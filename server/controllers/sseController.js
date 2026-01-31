/**
 * SSE (Server-Sent Events) Controller for live match updates
 */
const matchQueries = require('../models/matchQueries');

// Store active SSE connections per match
const matchConnections = new Map();

// Clean up dead connections periodically
setInterval(() => {
    for (const [matchId, clients] of matchConnections.entries()) {
        const activeClients = clients.filter(client => !client.res.writableEnded);
        if (activeClients.length === 0) {
            matchConnections.delete(matchId);
        } else {
            matchConnections.set(matchId, activeClients);
        }
    }
}, 30000);

// Simulate live score changes
const simulateLiveUpdate = (match) => {
    if (match.status !== 'live') return match;

    const updatedMatch = JSON.parse(JSON.stringify(match));
    const currentInnings = updatedMatch.innings?.[updatedMatch.currentInnings - 1];

    if (currentInnings) {
        const outcomes = [0, 0, 1, 1, 1, 2, 4, 6];
        const randomRuns = outcomes[Math.floor(Math.random() * outcomes.length)];

        currentInnings.runs += randomRuns;

        if (currentInnings.overs > 0) {
            currentInnings.runRate = parseFloat((currentInnings.runs / currentInnings.overs).toFixed(2));
        }

        // Update required run rate if chasing
        if (currentInnings.target && currentInnings.overs > 0) {
            const ballsRemaining = (updatedMatch.matchType === 'T20' ? 120 : 300) - (currentInnings.overs * 6);
            const runsNeeded = currentInnings.target - currentInnings.runs;
            if (ballsRemaining > 0) {
                currentInnings.requiredRunRate = parseFloat((runsNeeded / (ballsRemaining / 6)).toFixed(2));
            }
        }
    }

    return updatedMatch;
};

// Format match data for SSE broadcast
const formatMatchForSSE = (match) => ({
    id: match.id,
    status: match.status,
    currentInnings: match.currentInnings,
    innings: match.innings?.map(inn => ({
        battingTeam: inn.battingTeam,
        runs: inn.runs,
        wickets: inn.wickets,
        overs: inn.overs,
        runRate: inn.runRate,
        requiredRunRate: inn.requiredRunRate,
        target: inn.target
    })),
    batting: match.batting,
    bowling: match.bowling,
    partnership: match.partnership,
    recentOvers: match.recentOvers,
    timestamp: new Date().toISOString()
});

// SSE endpoint handler for live match updates
exports.subscribeToMatch = async (req, res) => {
    const { id } = req.params;

    // Validate match exists
    const match = await matchQueries.getMatchById(id);
    if (!match) {
        return res.status(404).json({ error: 'Match not found' });
    }

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering
    res.flushHeaders();

    // Send initial data
    const initialData = formatMatchForSSE(match);
    res.write(`event: connected\ndata: ${JSON.stringify({ message: 'Connected to live updates', match: initialData })}\n\n`);

    // Create client object
    const client = {
        id: Date.now(),
        res,
        matchId: id
    };

    // Add to connections map
    if (!matchConnections.has(id)) {
        matchConnections.set(id, []);
    }
    matchConnections.get(id).push(client);

    console.log(`🔌 SSE client ${client.id} connected to match ${id}. Total clients: ${matchConnections.get(id).length}`);

    // Send keepalive ping every 15 seconds
    const keepaliveInterval = setInterval(() => {
        if (!res.writableEnded) {
            res.write(`:keepalive\n\n`);
        }
    }, 15000);

    // For live matches, send simulated updates every 5 seconds
    let updateInterval;
    if (match.status === 'live') {
        let currentMatch = match;
        updateInterval = setInterval(async () => {
            if (res.writableEnded) {
                clearInterval(updateInterval);
                return;
            }

            try {
                // Simulate score update
                currentMatch = simulateLiveUpdate(currentMatch);
                const updateData = formatMatchForSSE(currentMatch);

                res.write(`event: scoreUpdate\ndata: ${JSON.stringify(updateData)}\n\n`);
            } catch (error) {
                console.error('Error sending SSE update:', error);
            }
        }, 5000);
    }

    // Handle client disconnect
    req.on('close', () => {
        clearInterval(keepaliveInterval);
        if (updateInterval) {
            clearInterval(updateInterval);
        }

        const clients = matchConnections.get(id);
        if (clients) {
            const index = clients.findIndex(c => c.id === client.id);
            if (index !== -1) {
                clients.splice(index, 1);
            }
            if (clients.length === 0) {
                matchConnections.delete(id);
            }
        }

        console.log(`🔌 SSE client ${client.id} disconnected from match ${id}`);
    });
};

// Broadcast update to all clients watching a match
exports.broadcastToMatch = (matchId, eventType, data) => {
    const clients = matchConnections.get(matchId);
    if (!clients || clients.length === 0) return;

    const message = `event: ${eventType}\ndata: ${JSON.stringify(data)}\n\n`;

    clients.forEach(client => {
        if (!client.res.writableEnded) {
            client.res.write(message);
        }
    });
};

// Get connection stats (for debugging/monitoring)
exports.getConnectionStats = () => {
    const stats = {};
    for (const [matchId, clients] of matchConnections.entries()) {
        stats[matchId] = clients.length;
    }
    return stats;
};
