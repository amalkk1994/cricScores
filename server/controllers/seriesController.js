const matchData = require('../data/matches.json');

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
exports.getAllSeries = (req, res) => {
    try {
        const { status, type } = req.query;
        let series = matchData.series;

        // Filter by status if provided
        if (status && ['ongoing', 'upcoming', 'completed'].includes(status)) {
            series = series.filter(s => s.status === status);
        }

        // Filter by type if provided
        if (type && ['Test', 'ODI', 'T20', 'Mixed'].includes(type)) {
            series = series.filter(s => s.type === type);
        }

        const normalizedSeries = series.map(normalizeSeries);

        // Sort: ongoing first, then upcoming, then completed
        const sortOrder = { ongoing: 0, upcoming: 1, completed: 2 };
        normalizedSeries.sort((a, b) => sortOrder[a.status] - sortOrder[b.status]);

        res.json({
            success: true,
            count: normalizedSeries.length,
            data: normalizedSeries,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get series by ID
exports.getSeriesById = (req, res) => {
    try {
        const { id } = req.params;
        const series = matchData.series.find(s => s.id === id);

        if (!series) {
            return res.status(404).json({ success: false, error: 'Series not found' });
        }

        // Get matches for this series
        const seriesMatches = matchData.matches
            .filter(m => m.series.id === id)
            .map(m => ({
                id: m.id,
                status: m.status,
                matchType: m.matchType,
                venue: m.venue,
                startTime: m.startTime,
                teams: m.teams,
                result: m.result
            }));

        res.json({
            success: true,
            data: {
                ...normalizeSeries(series),
                matches: seriesMatches
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
