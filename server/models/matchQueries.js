/**
 * Match database queries
 */
const { query } = require('../config/db');

// Get all matches with filtering
async function getAllMatches(status = null) {
    let sql = `
        SELECT 
            m.id, m.status, m.match_type as "matchType", m.venue,
            m.start_time as "startTime", m.day, m.session,
            m.current_innings as "currentInnings",
            m.result_winner_id, m.result_margin, m.result_margin_type, m.result_summary,
            json_build_object(
                'id', s.id,
                'name', s.name
            ) as series,
            json_build_object(
                'home', json_build_object(
                    'id', ht.id, 'name', ht.name, 'shortName', ht.short_name, 'color', ht.color
                ),
                'away', json_build_object(
                    'id', at.id, 'name', at.name, 'shortName', at.short_name, 'color', at.color
                )
            ) as teams
        FROM matches m
        LEFT JOIN series s ON m.series_id = s.id
        LEFT JOIN teams ht ON m.home_team_id = ht.id
        LEFT JOIN teams at ON m.away_team_id = at.id
    `;

    const params = [];
    if (status && ['live', 'upcoming', 'finished'].includes(status)) {
        sql += ' WHERE m.status = $1';
        params.push(status);
    }

    sql += ` ORDER BY 
        CASE m.status 
            WHEN 'live' THEN 0 
            WHEN 'upcoming' THEN 1 
            ELSE 2 
        END, m.start_time DESC`;

    const result = await query(sql, params);

    // Fetch innings for each match
    for (const match of result.rows) {
        const inningsResult = await query(
            `SELECT batting_team_id as "battingTeam", runs, wickets, overs, 
                    run_rate as "runRate", required_run_rate as "requiredRunRate", 
                    target, lead
             FROM innings 
             WHERE match_id = $1 
             ORDER BY innings_number`,
            [match.id]
        );
        match.innings = inningsResult.rows;

        // Build result object if match is finished
        if (match.result_summary) {
            match.result = {
                winner: match.result_winner_id,
                margin: match.result_margin,
                marginType: match.result_margin_type,
                summary: match.result_summary
            };
        } else {
            match.result = null;
        }
        delete match.result_winner_id;
        delete match.result_margin;
        delete match.result_margin_type;
        delete match.result_summary;
    }

    return result.rows;
}

// Get match by ID with full details
async function getMatchById(id) {
    const matchResult = await query(
        `SELECT 
            m.id, m.status, m.match_type as "matchType", m.venue,
            m.start_time as "startTime", m.day, m.session,
            m.current_innings as "currentInnings",
            m.result_winner_id, m.result_margin, m.result_margin_type, m.result_summary,
            json_build_object(
                'id', s.id,
                'name', s.name
            ) as series,
            json_build_object(
                'home', json_build_object(
                    'id', ht.id, 'name', ht.name, 'shortName', ht.short_name, 'color', ht.color
                ),
                'away', json_build_object(
                    'id', at.id, 'name', at.name, 'shortName', at.short_name, 'color', at.color
                )
            ) as teams
        FROM matches m
        LEFT JOIN series s ON m.series_id = s.id
        LEFT JOIN teams ht ON m.home_team_id = ht.id
        LEFT JOIN teams at ON m.away_team_id = at.id
        WHERE m.id = $1`,
        [id]
    );

    if (matchResult.rows.length === 0) {
        return null;
    }

    const match = matchResult.rows[0];

    // Build result object
    if (match.result_summary) {
        match.result = {
            winner: match.result_winner_id,
            margin: match.result_margin,
            marginType: match.result_margin_type,
            summary: match.result_summary
        };
    } else {
        match.result = null;
    }
    delete match.result_winner_id;
    delete match.result_margin;
    delete match.result_margin_type;
    delete match.result_summary;

    // Fetch innings
    const inningsResult = await query(
        `SELECT batting_team_id as "battingTeam", runs, wickets, overs, 
                run_rate as "runRate", required_run_rate as "requiredRunRate", 
                target, lead,
                extras_total as "extrasTotal", extras_wides as "extrasWides",
                extras_no_balls as "extrasNoBalls", extras_byes as "extrasByes",
                extras_leg_byes as "extrasLegByes"
         FROM innings 
         WHERE match_id = $1 
         ORDER BY innings_number`,
        [id]
    );
    match.innings = inningsResult.rows.map(inn => ({
        ...inn,
        extras: inn.extrasTotal ? {
            total: inn.extrasTotal,
            wides: inn.extrasWides,
            noBalls: inn.extrasNoBalls,
            byes: inn.extrasByes,
            legByes: inn.extrasLegByes
        } : undefined
    }));

    // Fetch current batting
    const battingResult = await query(
        `SELECT player_name as name, runs, balls, fours, sixes,
                strike_rate as "strikeRate", is_on_strike as "isOnStrike", status
         FROM current_batting 
         WHERE match_id = $1 
         ORDER BY position`,
        [id]
    );
    match.batting = battingResult.rows;

    // Fetch current bowling
    const bowlingResult = await query(
        `SELECT player_name as name, overs, maidens, runs, wickets,
                economy, is_bowling as "isBowling"
         FROM current_bowling 
         WHERE match_id = $1`,
        [id]
    );
    match.bowling = bowlingResult.rows;

    // Fetch partnership
    const partnershipResult = await query(
        `SELECT runs, balls, batsman1_name as batsman1, batsman2_name as batsman2
         FROM partnerships 
         WHERE match_id = $1 AND is_current = true
         LIMIT 1`,
        [id]
    );
    match.partnership = partnershipResult.rows[0] || null;

    // Fetch recent overs
    const recentOversResult = await query(
        `SELECT balls FROM recent_overs 
         WHERE match_id = $1 
         ORDER BY over_number`,
        [id]
    );
    match.recentOvers = recentOversResult.rows.map(r => r.balls);

    // Fetch commentary
    const commentaryResult = await query(
        `SELECT over_number as over, ball_number as ball, runs, text, timestamp
         FROM commentary 
         WHERE match_id = $1 
         ORDER BY timestamp DESC
         LIMIT 20`,
        [id]
    );
    match.commentary = commentaryResult.rows;

    // Fetch scorecard
    match.scorecard = {};
    for (let inningsNum = 1; inningsNum <= 4; inningsNum++) {
        const battingScorecard = await query(
            `SELECT player_name as name, runs, balls, fours, sixes,
                    strike_rate as "strikeRate", dismissal
             FROM scorecard_batting 
             WHERE match_id = $1 AND innings_number = $2
             ORDER BY batting_position`,
            [id, inningsNum]
        );

        const bowlingScorecard = await query(
            `SELECT player_name as name, overs, maidens, runs, wickets, economy
             FROM scorecard_bowling 
             WHERE match_id = $1 AND innings_number = $2
             ORDER BY bowling_position`,
            [id, inningsNum]
        );

        const fowResult = await query(
            `SELECT wicket_number as wicket, runs, over_number as over, batsman_name as batsman
             FROM fall_of_wickets 
             WHERE match_id = $1 AND innings_number = $2
             ORDER BY wicket_number`,
            [id, inningsNum]
        );

        if (battingScorecard.rows.length > 0 || bowlingScorecard.rows.length > 0) {
            const innings = match.innings[inningsNum - 1];
            match.scorecard[`innings${inningsNum}`] = {
                battingTeam: innings?.battingTeam,
                batting: battingScorecard.rows,
                bowling: bowlingScorecard.rows,
                fallOfWickets: fowResult.rows
            };
        }
    }

    return match;
}

// Update match score (for live simulation)
async function updateMatchScore(matchId, inningsNumber, runs, wickets, overs) {
    await query(
        `UPDATE innings 
         SET runs = $3, wickets = $4, overs = $5, 
             run_rate = CASE WHEN $5 > 0 THEN ROUND($3::numeric / $5, 2) ELSE 0 END
         WHERE match_id = $1 AND innings_number = $2`,
        [matchId, inningsNumber, runs, wickets, overs]
    );
}

// Add commentary entry
async function addCommentary(matchId, over, ball, runs, text) {
    await query(
        `INSERT INTO commentary (match_id, over_number, ball_number, runs, text)
         VALUES ($1, $2, $3, $4, $5)`,
        [matchId, over, ball, runs, text]
    );
}

module.exports = {
    getAllMatches,
    getMatchById,
    updateMatchScore,
    addCommentary
};
