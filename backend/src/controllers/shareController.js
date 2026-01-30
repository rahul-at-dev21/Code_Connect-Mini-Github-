const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/db');
const fs = require('fs');

// Generate share link for private repository
exports.generateShareLink = async (req, res) => {
  try {
    const { repoId } = req.params;
    const userId = req.user.userId;

    // Check if repo exists and user is owner
    const [repos] = await pool.query(
      'SELECT user_id, visibility, repo_name FROM repositories WHERE id = ?',
      [repoId]
    );

    if (repos.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Repository not found' 
      });
    }

    const repo = repos[0];

    if (repo.user_id !== userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. You are not the owner of this repository.' 
      });
    }

    if (repo.visibility !== 'private') {
      return res.status(400).json({ 
        success: false, 
        message: 'Share links are only for private repositories. This repo is public.' 
      });
    }

    // Check if share link already exists
    const [existingLinks] = await pool.query(
      'SELECT share_token, is_active FROM share_links WHERE repo_id = ?',
      [repoId]
    );

    let shareToken;
    let isNew = false;

    if (existingLinks.length > 0) {
      // Update existing link to active
      shareToken = existingLinks[0].share_token;
      if (!existingLinks[0].is_active) {
        await pool.query(
          'UPDATE share_links SET is_active = TRUE WHERE repo_id = ?',
          [repoId]
        );
      }
    } else {
      // Generate new share token
      shareToken = uuidv4();
      isNew = true;

      await pool.query(
        'INSERT INTO share_links (repo_id, share_token, is_active) VALUES (?, ?, TRUE)',
        [repoId, shareToken]
      );
    }

    const shareLink = `${process.env.FRONTEND_URL || 'http://127.0.0.1:5500'}/pages/repo.html?repoId=${repoId}&token=${shareToken}`;

    res.json({
      success: true,
      message: isNew ? 'Share link generated successfully' : 'Share link retrieved successfully',
      data: {
        shareToken,
        shareLink,
        repoName: repo.repo_name
      }
    });
  } catch (error) {
    console.error('Generate share link error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while generating share link' 
    });
  }
};

// Disable share link
exports.disableShareLink = async (req, res) => {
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

    // Deactivate share link
    const [result] = await pool.query(
      'UPDATE share_links SET is_active = FALSE WHERE repo_id = ?',
      [repoId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'No active share link found for this repository' 
      });
    }

    res.json({
      success: true,
      message: 'Share link disabled successfully'
    });
  } catch (error) {
    console.error('Disable share link error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while disabling share link' 
    });
  }
};

// Get shared repository details (public access with token)
exports.getSharedRepo = async (req, res) => {
  try {
    const { repoId } = req.params;
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({ 
        success: false, 
        message: 'Share token is required' 
      });
    }

    // Verify share token
    const [shareLinks] = await pool.query(
      'SELECT id, is_active FROM share_links WHERE repo_id = ? AND share_token = ?',
      [repoId, token]
    );

    if (shareLinks.length === 0 || !shareLinks[0].is_active) {
      return res.status(403).json({ 
        success: false, 
        message: 'Invalid or expired share link' 
      });
    }

    // Get repository details
    const [repos] = await pool.query(
      `SELECT r.id, r.repo_name, r.description, r.visibility, r.created_at, 
              u.name as owner_name,
              COUNT(DISTINCT f.id) as file_count
       FROM repositories r
       JOIN users u ON r.user_id = u.id
       LEFT JOIN files f ON r.id = f.repo_id
       WHERE r.id = ?
       GROUP BY r.id`,
      [repoId]
    );

    if (repos.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Repository not found' 
      });
    }

    res.json({
      success: true,
      data: {
        ...repos[0],
        isSharedView: true,
        shareToken: token
      }
    });
  } catch (error) {
    console.error('Get shared repo error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching shared repository' 
    });
  }
};

// Get files from shared repository
exports.getSharedRepoFiles = async (req, res) => {
  try {
    const { repoId } = req.params;
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({ 
        success: false, 
        message: 'Share token is required' 
      });
    }

    // Verify share token
    const [shareLinks] = await pool.query(
      'SELECT id, is_active FROM share_links WHERE repo_id = ? AND share_token = ?',
      [repoId, token]
    );

    if (shareLinks.length === 0 || !shareLinks[0].is_active) {
      return res.status(403).json({ 
        success: false, 
        message: 'Invalid or expired share link' 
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
      isSharedView: true
    });
  } catch (error) {
    console.error('Get shared repo files error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching files' 
    });
  }
};

// Download file from shared repository
exports.downloadSharedFile = async (req, res) => {
  try {
    const { fileId } = req.params;
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({ 
        success: false, 
        message: 'Share token is required' 
      });
    }

    // Get file info
    const [files] = await pool.query(
      `SELECT f.*, r.id as repo_id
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

    // Verify share token for this repo
    const [shareLinks] = await pool.query(
      'SELECT id, is_active FROM share_links WHERE repo_id = ? AND share_token = ?',
      [file.repo_id, token]
    );

    if (shareLinks.length === 0 || !shareLinks[0].is_active) {
      return res.status(403).json({ 
        success: false, 
        message: 'Invalid or expired share link' 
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
    console.error('Download shared file error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while downloading file' 
    });
  }
};
