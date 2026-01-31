const express = require('express');
const router = express.Router();
const matchController = require('../controllers/matchController');

// GET all matches
router.get('/', matchController.getAllMatches);

// GET match by ID
router.get('/:id', matchController.getMatchById);

module.exports = router;
