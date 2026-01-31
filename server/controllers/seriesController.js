const seriesQueries = require('../models/seriesQueries');

// Normalize series data
const normalizeSeries = (series) => ({
    id: series.id,
    name: series.name,
    shortName: series.shortName,
    type: series.type,
    startDate: series.startDate,
    endDate: series.endDate,
    status: series.status,
    matchCount: series.matchCount,
    teams: series.teams
});

// Get all series
exports.getAllSeries = async (req, res) => {
    try {
        const { status, type } = req.query;
        const series = await seriesQueries.getAllSeries(status, type);

        const normalizedSeries = series.map(normalizeSeries);

        res.json({
            success: true,
            count: normalizedSeries.length,
            data: normalizedSeries,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error fetching series:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get series by ID
exports.getSeriesById = async (req, res) => {
    try {
        const { id } = req.params;
        const series = await seriesQueries.getSeriesById(id);

        if (!series) {
            return res.status(404).json({ success: false, error: 'Series not found' });
        }

        res.json({
            success: true,
            data: {
                ...normalizeSeries(series),
                matches: series.matches
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error fetching series:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};
