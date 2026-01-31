/**
 * Series database queries
 */
const { query } = require('../config/db');

// Get all series with filtering
async function getAllSeries(status = null, type = null) {
    let sql = `
        SELECT 
            s.id, s.name, s.short_name as "shortName", s.type,
            s.start_date as "startDate", s.end_date as "endDate",
            s.status, s.match_count as "matchCount"
        FROM series s
        WHERE 1=1
    `;

    const params = [];
    let paramIndex = 1;

    if (status && ['upcoming', 'ongoing', 'completed'].includes(status)) {
        sql += ` AND s.status = $${paramIndex}`;
        params.push(status);
        paramIndex++;
    }

    if (type && ['Test', 'ODI', 'T20', 'Mixed'].includes(type)) {
        sql += ` AND s.type = $${paramIndex}`;
        params.push(type);
    }

    sql += ` ORDER BY 
        CASE s.status 
            WHEN 'ongoing' THEN 0 
            WHEN 'upcoming' THEN 1 
            ELSE 2 
        END, s.start_date DESC`;

    const result = await query(sql, params);

    // Fetch teams for each series
    for (const series of result.rows) {
        const teamsResult = await query(
            `SELECT t.id, t.name, t.short_name as "shortName", t.color
             FROM teams t
             JOIN series_teams st ON t.id = st.team_id
             WHERE st.series_id = $1`,
            [series.id]
        );
        series.teams = teamsResult.rows;
    }

    return result.rows;
}

// Get series by ID with matches
async function getSeriesById(id) {
    const seriesResult = await query(
        `SELECT 
            s.id, s.name, s.short_name as "shortName", s.type,
            s.start_date as "startDate", s.end_date as "endDate",
            s.status, s.match_count as "matchCount"
        FROM series s
        WHERE s.id = $1`,
        [id]
    );

    if (seriesResult.rows.length === 0) {
        return null;
    }

    const series = seriesResult.rows[0];

    // Fetch teams
    const teamsResult = await query(
        `SELECT t.id, t.name, t.short_name as "shortName", t.color
         FROM teams t
         JOIN series_teams st ON t.id = st.team_id
         WHERE st.series_id = $1`,
        [id]
    );
    series.teams = teamsResult.rows;

    // Fetch matches for this series
    const matchesResult = await query(
        `SELECT 
            m.id, m.status, m.match_type as "matchType", m.venue,
            m.start_time as "startTime",
            m.result_summary,
            json_build_object(
                'home', json_build_object(
                    'id', ht.id, 'name', ht.name, 'shortName', ht.short_name, 'color', ht.color
                ),
                'away', json_build_object(
                    'id', at.id, 'name', at.name, 'shortName', at.short_name, 'color', at.color
                )
            ) as teams
        FROM matches m
        LEFT JOIN teams ht ON m.home_team_id = ht.id
        LEFT JOIN teams at ON m.away_team_id = at.id
        WHERE m.series_id = $1
        ORDER BY m.start_time`,
        [id]
    );

    series.matches = matchesResult.rows.map(m => ({
        ...m,
        result: m.result_summary ? { summary: m.result_summary } : null
    }));

    return series;
}

module.exports = {
    getAllSeries,
    getSeriesById
};
