const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { pool } = require('../config/db');

// Ensure uploads directory exists
const uploadDir = process.env.UPLOAD_DIR || 'uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: timestamp-originalname
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  // Accept all file types
  cb(null, true);
};

// Create multer upload instance
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 52428800 // 50MB default
  }
});

// Upload file to repository
exports.uploadFile = async (req, res) => {
  try {
    const { repoId } = req.params;
    const userId = req.user.userId;

    // Check if repo exists and user is owner
    const [repos] = await pool.query(
      'SELECT user_id FROM repositories WHERE id = ?',
      [repoId]
    );

    if (repos.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Repository not found' 
      });
    }

    if (repos[0].user_id !== userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. You are not the owner of this repository.' 
      });
    }

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'No file uploaded' 
      });
    }

    const { originalname, filename, size, mimetype, path: filePath } = req.file;

    // Check if file with same name exists in this repo
    const [existingFiles] = await pool.query(
      'SELECT id, version FROM files WHERE repo_id = ? AND original_filename = ? ORDER BY version DESC LIMIT 1',
      [repoId, originalname]
    );

    let version = 1;
    if (existingFiles.length > 0) {
      // File exists, increment version
      version = existingFiles[0].version + 1;
    }

    // Insert file record
    const [result] = await pool.query(
      `INSERT INTO files (repo_id, filename, original_filename, file_path, file_size, mime_type, version, uploaded_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [repoId, filename, originalname, filePath, size, mimetype, version, userId]
    );

    res.status(201).json({
      success: true,
      message: `File uploaded successfully${version > 1 ? ` (version ${version})` : ''}`,
      data: {
        fileId: result.insertId,
        filename: originalname,
        version,
        size,
        mimetype
      }
    });
  } catch (error) {
    console.error('Upload file error:', error);
    
    // Delete uploaded file if database insert failed
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ 
        success: false, 
        message: 'File size exceeds 50MB limit' 
      });
    }
    
    res.status(500).json({ 
      success: false, 
      message: 'Server error while uploading file' 
    });
  }
};

// Get all files in a repository
exports.getRepoFiles = async (req, res) => {
  try {
    const { repoId } = req.params;
    const userId = req.user.userId;

    // Check if repo exists and user has access
    const [repos] = await pool.query(
      'SELECT user_id, visibility FROM repositories WHERE id = ?',
      [repoId]
    );

    if (repos.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Repository not found' 
      });
    }

    const repo = repos[0];

    // Check access rights
    if (repo.visibility === 'private' && repo.user_id !== userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. This is a private repository.' 
      });
    }

    // Get latest version of each file
    const [files] = await pool.query(
      `SELECT f.id, f.original_filename, f.file_size, f.mime_type, f.version, f.created_at,
              u.name as uploaded_by_name,
              (SELECT COUNT(*) FROM files WHERE original_filename = f.original_filename AND repo_id = f.repo_id) as version_count
       FROM files f
       JOIN users u ON f.uploaded_by = u.id
       WHERE f.repo_id = ? AND f.version = (
         SELECT MAX(version) FROM files WHERE original_filename = f.original_filename AND repo_id = f.repo_id
       )
       ORDER BY f.created_at DESC`,
      [repoId]
    );

    res.json({
      success: true,
      data: files,
      isOwner: repo.user_id === userId
    });
  } catch (error) {
    console.error('Get repo files error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching files' 
    });
  }
};

// Download file
exports.downloadFile = async (req, res) => {
  try {
    const { fileId } = req.params;
    const userId = req.user.userId;

    // Get file info
    const [files] = await pool.query(
      `SELECT f.*, r.user_id, r.visibility
       FROM files f
       JOIN repositories r ON f.repo_id = r.id
       WHERE f.id = ?`,
      [fileId]
    );

    if (files.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'File not found' 
      });
    }

    const file = files[0];

    // Check access rights
    if (file.visibility === 'private' && file.user_id !== userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. This file belongs to a private repository.' 
      });
    }

    // Check if file exists on disk
    if (!fs.existsSync(file.file_path)) {
      return res.status(404).json({ 
        success: false, 
        message: 'File not found on server' 
      });
    }

    // Send file for download
    res.download(file.file_path, file.original_filename);
  } catch (error) {
    console.error('Download file error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while downloading file' 
    });
  }
};

// Delete file
exports.deleteFile = async (req, res) => {
  try {
    const { fileId } = req.params;
    const userId = req.user.userId;

    // Get file info
    const [files] = await pool.query(
      `SELECT f.*, r.user_id
       FROM files f
       JOIN repositories r ON f.repo_id = r.id
       WHERE f.id = ?`,
      [fileId]
    );

    if (files.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'File not found' 
      });
    }

    const file = files[0];

    // Check if user is repo owner
    if (file.user_id !== userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. You are not the owner of this repository.' 
      });
    }

    // Delete file from disk
    if (fs.existsSync(file.file_path)) {
      fs.unlinkSync(file.file_path);
    }

    // Delete file record from database
    await pool.query('DELETE FROM files WHERE id = ?', [fileId]);

    res.json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while deleting file' 
    });
  }
};

// Get file versions
exports.getFileVersions = async (req, res) => {
  try {
    const { fileId } = req.params;
    const userId = req.user.userId;

    // Get file info to determine repo and original filename
    const [fileInfo] = await pool.query(
      `SELECT f.repo_id, f.original_filename, r.user_id, r.visibility
       FROM files f
       JOIN repositories r ON f.repo_id = r.id
       WHERE f.id = ?`,
      [fileId]
    );

    if (fileInfo.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'File not found' 
      });
    }

    const { repo_id, original_filename, user_id, visibility } = fileInfo[0];

    // Check access rights
    if (visibility === 'private' && user_id !== userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. This file belongs to a private repository.' 
      });
    }

    // Get all versions of this file
    const [versions] = await pool.query(
      `SELECT f.id, f.version, f.file_size, f.mime_type, f.created_at, u.name as uploaded_by_name
       FROM files f
       JOIN users u ON f.uploaded_by = u.id
       WHERE f.repo_id = ? AND f.original_filename = ?
       ORDER BY f.version DESC`,
      [repo_id, original_filename]
    );

    res.json({
      success: true,
      data: {
        filename: original_filename,
        versions
      }
    });
  } catch (error) {
    console.error('Get file versions error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching file versions' 
    });
  }
};

// Download specific version
exports.downloadVersion = async (req, res) => {
  try {
    const { fileId, version } = req.params;
    const userId = req.user.userId;

    // Get file info to determine repo and original filename
    const [fileInfo] = await pool.query(
      `SELECT f.repo_id, f.original_filename, r.user_id, r.visibility
       FROM files f
       JOIN repositories r ON f.repo_id = r.id
       WHERE f.id = ?`,
      [fileId]
    );

    if (fileInfo.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'File not found' 
      });
    }

    const { repo_id, original_filename, user_id, visibility } = fileInfo[0];

    // Check access rights
    if (visibility === 'private' && user_id !== userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. This file belongs to a private repository.' 
      });
    }

    // Get specific version
    const [versions] = await pool.query(
      `SELECT file_path, original_filename FROM files 
       WHERE repo_id = ? AND original_filename = ? AND version = ?`,
      [repo_id, original_filename, version]
    );

    if (versions.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Version not found' 
      });
    }

    const versionFile = versions[0];

    // Check if file exists on disk
    if (!fs.existsSync(versionFile.file_path)) {
      return res.status(404).json({ 
        success: false, 
        message: 'File not found on server' 
      });
    }

    // Send file for download with version in filename
    const downloadName = `${path.parse(versionFile.original_filename).name}_v${version}${path.extname(versionFile.original_filename)}`;
    res.download(versionFile.file_path, downloadName);
  } catch (error) {
    console.error('Download version error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while downloading file version' 
    });
  }
};

// Export upload middleware
exports.uploadMiddleware = upload.single('file');
