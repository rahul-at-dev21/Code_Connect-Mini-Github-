const express = require('express');
const router = express.Router();
const shareController = require('../controllers/shareController');
const authMiddleware = require('../middleware/auth');

// Protected routes (require authentication)
router.post('/repos/:repoId/share', authMiddleware, shareController.generateShareLink);
router.delete('/repos/:repoId/share', authMiddleware, shareController.disableShareLink);

// Public routes (token-based access)
router.get('/shared/repos/:repoId', shareController.getSharedRepo);
router.get('/shared/repos/:repoId/files', shareController.getSharedRepoFiles);
router.get('/shared/files/:fileId/download', shareController.downloadSharedFile);

module.exports = router;
