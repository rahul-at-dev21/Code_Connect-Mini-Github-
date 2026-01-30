const express = require('express');
const router = express.Router();
const repoController = require('../controllers/repoController');
const authMiddleware = require('../middleware/auth');

// All routes require authentication
router.use(authMiddleware);

// Repository CRUD
router.post('/', repoController.createRepo);
router.get('/', repoController.getMyRepos);
router.get('/:repoId', repoController.getRepoById);
router.put('/:repoId', repoController.updateRepo);
router.delete('/:repoId', repoController.deleteRepo);

module.exports = router;
