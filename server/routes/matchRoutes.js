const express = require('express');
const router = express.Router();
const matchController = require('../controllers/matchController');
const sseController = require('../controllers/sseController');

// GET all matches
router.get('/', matchController.getAllMatches);

// GET SSE stream for live match updates
router.get('/:id/live', sseController.subscribeToMatch);

// GET match by ID
router.get('/:id', matchController.getMatchById);

module.exports = router;
