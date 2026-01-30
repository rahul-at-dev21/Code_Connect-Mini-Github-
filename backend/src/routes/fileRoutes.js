const express = require('express');
const router = express.Router();
const fileController = require('../controllers/fileController');
const authMiddleware = require('../middleware/auth');

// All routes require authentication
router.use(authMiddleware);

// File operations on repositories
router.post('/repos/:repoId/files/upload', fileController.uploadMiddleware, fileController.uploadFile);
router.get('/repos/:repoId/files', fileController.getRepoFiles);

// File operations
router.get('/files/:fileId/download', fileController.downloadFile);
router.delete('/files/:fileId', fileController.deleteFile);

// Version history
router.get('/files/:fileId/versions', fileController.getFileVersions);
router.get('/files/:fileId/versions/:version/download', fileController.downloadVersion);

module.exports = router;
