const express = require('express');
const router = express.Router();
const seriesController = require('../controllers/seriesController');

// GET all series
router.get('/', seriesController.getAllSeries);

// GET series by ID
router.get('/:id', seriesController.getSeriesById);

module.exports = router;
