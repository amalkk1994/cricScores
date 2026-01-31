const matchData = require('../data/matches.json');

// Simulate live score changes for demo purposes
const simulateLiveScore = (match) => {
    if (match.status !== 'live') return match;

    // Clone match to avoid mutating original data
    const updatedMatch = JSON.parse(JSON.stringify(match));
    const currentInnings = updatedMatch.innings[updatedMatch.currentInnings - 1];

    if (currentInnings) {
        // Random ball outcome simulation
        const outcomes = [0, 0, 1, 1, 1, 2, 4, 6];
        const randomRuns = outcomes[Math.floor(Math.random() * outcomes.length)];

        // Update score slightly for "live" effect
        currentInnings.runs += randomRuns;

        // Update run rate
        if (currentInnings.overs > 0) {
            currentInnings.runRate = parseFloat((currentInnings.runs / currentInnings.overs).toFixed(2));
        }
    }

    return updatedMatch;
};

// Normalize match data for API response
const normalizeMatch = (match, includeFull = false) => {
    const base = {
        id: match.id,
        status: match.status,
        matchType: match.matchType,
        venue: match.venue,
        series: match.series,
        startTime: match.startTime,
        teams: match.teams,
        result: match.result,
        day: match.day,
        session: match.session,
    };

    // For list view, include current score summary
    if (match.innings && match.innings.length > 0) {
        base.innings = match.innings.map(inn => ({
            battingTeam: inn.battingTeam,
            runs: inn.runs,
            wickets: inn.wickets,
            overs: inn.overs,
            runRate: inn.runRate,
            target: inn.target,
            requiredRunRate: inn.requiredRunRate,
            lead: inn.lead
        }));
        base.currentInnings = match.currentInnings;
    }

    // For detail view, include everything
    if (includeFull) {
        base.batting = match.batting;
        base.bowling = match.bowling;
        base.recentOvers = match.recentOvers;
        base.partnership = match.partnership;
        base.commentary = match.commentary;
        base.scorecard = match.scorecard;
    }

    return base;
};

// Get all matches
exports.getAllMatches = (req, res) => {
    try {
        const { status } = req.query;
        let matches = matchData.matches;

        // Filter by status if provided
        if (status && ['live', 'upcoming', 'finished'].includes(status)) {
            matches = matches.filter(m => m.status === status);
        }

        // Simulate live score updates
        const normalizedMatches = matches.map(match => {
            const updatedMatch = match.status === 'live' ? simulateLiveScore(match) : match;
            return normalizeMatch(updatedMatch, false);
        });

        // Sort: live first, then upcoming, then finished
        const sortOrder = { live: 0, upcoming: 1, finished: 2 };
        normalizedMatches.sort((a, b) => sortOrder[a.status] - sortOrder[b.status]);

        res.json({
            success: true,
            count: normalizedMatches.length,
            data: normalizedMatches,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get match by ID
exports.getMatchById = (req, res) => {
    try {
        const { id } = req.params;
        const match = matchData.matches.find(m => m.id === id);

        if (!match) {
            return res.status(404).json({ success: false, error: 'Match not found' });
        }

        // Simulate live score for live matches
        const updatedMatch = match.status === 'live' ? simulateLiveScore(match) : match;
        const normalizedMatch = normalizeMatch(updatedMatch, true);

        res.json({
            success: true,
            data: normalizedMatch,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
