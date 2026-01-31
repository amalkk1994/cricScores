/**
 * Seed script to migrate data from matches.json to PostgreSQL
 * Run: node migrations/seed.js
 */
require('dotenv').config();
const { pool } = require('../config/db');
const matchData = require('../data/matches.json');

async function seed() {
    const client = await pool.connect();

    try {
        console.log('🌱 Starting database seeding...\n');

        await client.query('BEGIN');

        // Extract unique teams from matches
        const teamsMap = new Map();
        matchData.matches.forEach(match => {
            const { home, away } = match.teams;
            teamsMap.set(home.id, home);
            teamsMap.set(away.id, away);
        });

        // Insert teams
        console.log('📦 Seeding teams...');
        for (const team of teamsMap.values()) {
            await client.query(
                `INSERT INTO teams (id, name, short_name, color)
                 VALUES ($1, $2, $3, $4)
                 ON CONFLICT (id) DO UPDATE SET 
                    name = EXCLUDED.name,
                    short_name = EXCLUDED.short_name,
                    color = EXCLUDED.color`,
                [team.id, team.name, team.shortName, team.color]
            );
        }
        console.log(`   ✓ Inserted ${teamsMap.size} teams`);

        // Insert series
        console.log('📦 Seeding series...');
        const seriesMap = new Map();
        matchData.matches.forEach(match => {
            if (match.series) {
                seriesMap.set(match.series.id, match.series);
            }
        });

        if (matchData.series) {
            matchData.series.forEach(s => seriesMap.set(s.id, s));
        }

        for (const series of seriesMap.values()) {
            await client.query(
                `INSERT INTO series (id, name, short_name, type, start_date, end_date, status, match_count)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                 ON CONFLICT (id) DO UPDATE SET 
                    name = EXCLUDED.name`,
                [
                    series.id,
                    series.name,
                    series.shortName || null,
                    series.type || 'Mixed',
                    series.startDate || null,
                    series.endDate || null,
                    series.status || 'ongoing',
                    series.matchCount || 0
                ]
            );
        }
        console.log(`   ✓ Inserted ${seriesMap.size} series`);

        // Insert matches
        console.log('📦 Seeding matches...');
        for (const match of matchData.matches) {
            await client.query(
                `INSERT INTO matches (
                    id, status, match_type, venue, series_id, start_time,
                    day, session, home_team_id, away_team_id, current_innings,
                    result_winner_id, result_margin, result_margin_type, result_summary
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
                 ON CONFLICT (id) DO UPDATE SET 
                    status = EXCLUDED.status,
                    current_innings = EXCLUDED.current_innings,
                    result_summary = EXCLUDED.result_summary`,
                [
                    match.id,
                    match.status,
                    match.matchType,
                    match.venue,
                    match.series?.id || null,
                    match.startTime,
                    match.day || null,
                    match.session || null,
                    match.teams.home.id,
                    match.teams.away.id,
                    match.currentInnings || 0,
                    match.result?.winner || null,
                    match.result?.margin || null,
                    match.result?.marginType || null,
                    match.result?.summary || null
                ]
            );

            // Insert innings
            if (match.innings && match.innings.length > 0) {
                for (let i = 0; i < match.innings.length; i++) {
                    const inn = match.innings[i];
                    await client.query(
                        `INSERT INTO innings (
                            match_id, innings_number, batting_team_id, runs, wickets, overs,
                            run_rate, required_run_rate, target, lead,
                            extras_total, extras_wides, extras_no_balls, extras_byes, extras_leg_byes
                        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
                         ON CONFLICT (match_id, innings_number) DO UPDATE SET 
                            runs = EXCLUDED.runs,
                            wickets = EXCLUDED.wickets,
                            overs = EXCLUDED.overs,
                            run_rate = EXCLUDED.run_rate`,
                        [
                            match.id,
                            i + 1,
                            inn.battingTeam,
                            inn.runs || 0,
                            inn.wickets || 0,
                            inn.overs || 0,
                            inn.runRate || null,
                            inn.requiredRunRate || null,
                            inn.target || null,
                            inn.lead || null,
                            inn.extras?.total || 0,
                            inn.extras?.wides || 0,
                            inn.extras?.noBalls || 0,
                            inn.extras?.byes || 0,
                            inn.extras?.legByes || 0
                        ]
                    );
                }
            }

            // Insert current batting
            if (match.batting && match.batting.length > 0) {
                // Clear existing
                await client.query('DELETE FROM current_batting WHERE match_id = $1', [match.id]);

                for (let i = 0; i < match.batting.length; i++) {
                    const batter = match.batting[i];
                    await client.query(
                        `INSERT INTO current_batting (
                            match_id, player_name, runs, balls, fours, sixes,
                            strike_rate, is_on_strike, status, position
                        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
                        [
                            match.id,
                            batter.name,
                            batter.runs || 0,
                            batter.balls || 0,
                            batter.fours || 0,
                            batter.sixes || 0,
                            batter.strikeRate || null,
                            batter.isOnStrike || false,
                            batter.status || 'batting',
                            i
                        ]
                    );
                }
            }

            // Insert current bowling
            if (match.bowling && match.bowling.length > 0) {
                // Clear existing
                await client.query('DELETE FROM current_bowling WHERE match_id = $1', [match.id]);

                for (const bowler of match.bowling) {
                    await client.query(
                        `INSERT INTO current_bowling (
                            match_id, player_name, overs, maidens, runs, wickets,
                            economy, is_bowling
                        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
                        [
                            match.id,
                            bowler.name,
                            bowler.overs || 0,
                            bowler.maidens || 0,
                            bowler.runs || 0,
                            bowler.wickets || 0,
                            bowler.economy || null,
                            bowler.isBowling || false
                        ]
                    );
                }
            }

            // Insert partnership
            if (match.partnership) {
                await client.query('DELETE FROM partnerships WHERE match_id = $1', [match.id]);
                await client.query(
                    `INSERT INTO partnerships (match_id, runs, balls, batsman1_name, batsman2_name, is_current)
                     VALUES ($1, $2, $3, $4, $5, true)`,
                    [
                        match.id,
                        match.partnership.runs || 0,
                        match.partnership.balls || 0,
                        match.partnership.batsman1,
                        match.partnership.batsman2
                    ]
                );
            }

            // Insert recent overs
            if (match.recentOvers && match.recentOvers.length > 0) {
                await client.query('DELETE FROM recent_overs WHERE match_id = $1', [match.id]);
                for (let i = 0; i < match.recentOvers.length; i++) {
                    await client.query(
                        `INSERT INTO recent_overs (match_id, over_number, balls)
                         VALUES ($1, $2, $3)`,
                        [match.id, i, JSON.stringify(match.recentOvers[i])]
                    );
                }
            }

            // Insert commentary
            if (match.commentary && match.commentary.length > 0) {
                await client.query('DELETE FROM commentary WHERE match_id = $1', [match.id]);
                for (const comm of match.commentary) {
                    await client.query(
                        `INSERT INTO commentary (match_id, over_number, ball_number, runs, text, timestamp)
                         VALUES ($1, $2, $3, $4, $5, $6)`,
                        [
                            match.id,
                            comm.over,
                            comm.ball,
                            comm.runs || 0,
                            comm.text,
                            comm.timestamp || new Date().toISOString()
                        ]
                    );
                }
            }

            // Insert scorecard data
            if (match.scorecard) {
                for (const [inningsKey, inningsData] of Object.entries(match.scorecard)) {
                    const inningsNum = parseInt(inningsKey.replace('innings', ''));

                    // Batting entries
                    if (inningsData.batting) {
                        for (let i = 0; i < inningsData.batting.length; i++) {
                            const bat = inningsData.batting[i];
                            await client.query(
                                `INSERT INTO scorecard_batting (
                                    match_id, innings_number, player_name, runs, balls,
                                    fours, sixes, strike_rate, dismissal, batting_position
                                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                                 ON CONFLICT DO NOTHING`,
                                [
                                    match.id,
                                    inningsNum,
                                    bat.name,
                                    bat.runs || 0,
                                    bat.balls || 0,
                                    bat.fours || 0,
                                    bat.sixes || 0,
                                    bat.strikeRate || null,
                                    bat.dismissal,
                                    i
                                ]
                            );
                        }
                    }

                    // Bowling entries
                    if (inningsData.bowling) {
                        for (let i = 0; i < inningsData.bowling.length; i++) {
                            const bowl = inningsData.bowling[i];
                            await client.query(
                                `INSERT INTO scorecard_bowling (
                                    match_id, innings_number, player_name, overs, maidens,
                                    runs, wickets, economy, bowling_position
                                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                                 ON CONFLICT DO NOTHING`,
                                [
                                    match.id,
                                    inningsNum,
                                    bowl.name,
                                    bowl.overs || 0,
                                    bowl.maidens || 0,
                                    bowl.runs || 0,
                                    bowl.wickets || 0,
                                    bowl.economy || null,
                                    i
                                ]
                            );
                        }
                    }

                    // Fall of wickets
                    if (inningsData.fallOfWickets) {
                        for (const fow of inningsData.fallOfWickets) {
                            await client.query(
                                `INSERT INTO fall_of_wickets (
                                    match_id, innings_number, wicket_number, runs, over_number, batsman_name
                                ) VALUES ($1, $2, $3, $4, $5, $6)
                                 ON CONFLICT DO NOTHING`,
                                [
                                    match.id,
                                    inningsNum,
                                    fow.wicket,
                                    fow.runs || 0,
                                    fow.over,
                                    fow.batsman
                                ]
                            );
                        }
                    }
                }
            }
        }
        console.log(`   ✓ Inserted ${matchData.matches.length} matches with related data`);

        await client.query('COMMIT');
        console.log('\n✅ Database seeding completed successfully!');

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Seeding failed:', error.message);
        throw error;
    } finally {
        client.release();
        await pool.end();
    }
}

// Run if called directly
if (require.main === module) {
    seed()
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
}

module.exports = { seed };
