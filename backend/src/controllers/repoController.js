const { pool } = require('../config/db');

// Create new repository
exports.createRepo = async (req, res) => {
  try {
    const { repo_name, description, visibility } = req.body;
    const userId = req.user.userId;

    // Validation
    if (!repo_name) {
      return res.status(400).json({ 
        success: false, 
        message: 'Repository name is required' 
      });
    }

    if (visibility && !['public', 'private'].includes(visibility)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Visibility must be either public or private' 
      });
    }

    // Check if repo name already exists for this user
    const [existing] = await pool.query(
      'SELECT id FROM repositories WHERE repo_name = ? AND user_id = ?',
      [repo_name, userId]
    );

    if (existing.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'You already have a repository with this name' 
      });
    }

    // Insert repository
    const [result] = await pool.query(
      'INSERT INTO repositories (repo_name, description, visibility, user_id) VALUES (?, ?, ?, ?)',
      [repo_name, description || null, visibility || 'private', userId]
    );

    res.status(201).json({
      success: true,
      message: 'Repository created successfully',
      data: {
        repoId: result.insertId,
        repo_name,
        description,
        visibility: visibility || 'private'
      }
    });
  } catch (error) {
    console.error('Create repo error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while creating repository' 
    });
  }
};

// Get all repositories for logged-in user
exports.getMyRepos = async (req, res) => {
  try {
    const userId = req.user.userId;

    const [repos] = await pool.query(
      `SELECT r.id, r.repo_name, r.description, r.visibility, r.created_at, r.updated_at,
              COUNT(DISTINCT f.id) as file_count
       FROM repositories r
       LEFT JOIN files f ON r.id = f.repo_id
       WHERE r.user_id = ?
       GROUP BY r.id
       ORDER BY r.created_at DESC`,
      [userId]
    );

    res.json({
      success: true,
      data: repos
    });
  } catch (error) {
    console.error('Get repos error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching repositories' 
    });
  }
};

// Get single repository details
exports.getRepoById = async (req, res) => {
  try {
    const { repoId } = req.params;
    const userId = req.user.userId;

    const [repos] = await pool.query(
      `SELECT r.*, u.name as owner_name, u.email as owner_email,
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

    const repo = repos[0];

    // Check access rights
    if (repo.visibility === 'private' && repo.user_id !== userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. This is a private repository.' 
      });
    }

    // Add ownership flag
    repo.isOwner = repo.user_id === userId;

    res.json({
      success: true,
      data: repo
    });
  } catch (error) {
    console.error('Get repo by id error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching repository' 
    });
  }
};

// Update repository
exports.updateRepo = async (req, res) => {
  try {
    const { repoId } = req.params;
    const { repo_name, description, visibility } = req.body;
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

    // Validation
    if (visibility && !['public', 'private'].includes(visibility)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Visibility must be either public or private' 
      });
    }

    // Build update query dynamically
    const updates = [];
    const values = [];

    if (repo_name) {
      updates.push('repo_name = ?');
      values.push(repo_name);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    if (visibility) {
      updates.push('visibility = ?');
      values.push(visibility);
    }

    if (updates.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No fields to update' 
      });
    }

    values.push(repoId);

    await pool.query(
      `UPDATE repositories SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    res.json({
      success: true,
      message: 'Repository updated successfully'
    });
  } catch (error) {
    console.error('Update repo error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while updating repository' 
    });
  }
};

// Delete repository
exports.deleteRepo = async (req, res) => {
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

    // Delete repository (cascade will delete files and share links)
    await pool.query('DELETE FROM repositories WHERE id = ?', [repoId]);

    res.json({
      success: true,
      message: 'Repository deleted successfully'
    });
  } catch (error) {
    console.error('Delete repo error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while deleting repository' 
    });
  }
};
