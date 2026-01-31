/**
 * Database verification script
 * Run: node scripts/verifyDb.js
 */
require('dotenv').config();
const { pool, query } = require('../config/db');

async function verify() {
    console.log('🔍 Verifying database setup...\n');

    let success = true;
    const results = {};

    try {
        // Test connection
        console.log('1. Testing PostgreSQL connection...');
        const connResult = await query('SELECT NOW() as time');
        console.log(`   ✓ Connected successfully at ${connResult.rows[0].time}\n`);

        // Check tables exist
        console.log('2. Checking tables...');
        const tables = [
            'teams', 'series', 'series_teams', 'matches', 'innings',
            'current_batting', 'current_bowling', 'partnerships',
            'recent_overs', 'commentary', 'scorecard_batting',
            'scorecard_bowling', 'fall_of_wickets'
        ];

        for (const table of tables) {
            const tableCheck = await query(
                `SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_name = $1
                )`,
                [table]
            );
            const exists = tableCheck.rows[0].exists;
            results[table] = exists;
            console.log(`   ${exists ? '✓' : '✗'} ${table}`);
        }

        const missingTables = Object.entries(results).filter(([_, exists]) => !exists);
        if (missingTables.length > 0) {
            console.log('\n⚠️  Some tables are missing. Run the schema first:');
            console.log('   psql -U <user> -d cricket_scores -f migrations/schema.sql\n');
            success = false;
        } else {
            console.log('   ✓ All tables exist\n');
        }

        // Check data counts
        console.log('3. Checking data...');

        const teamsCount = await query('SELECT COUNT(*) FROM teams');
        console.log(`   Teams: ${teamsCount.rows[0].count}`);

        const seriesCount = await query('SELECT COUNT(*) FROM series');
        console.log(`   Series: ${seriesCount.rows[0].count}`);

        const matchesCount = await query('SELECT COUNT(*) FROM matches');
        console.log(`   Matches: ${matchesCount.rows[0].count}`);

        const inningsCount = await query('SELECT COUNT(*) FROM innings');
        console.log(`   Innings: ${inningsCount.rows[0].count}`);

        const commentaryCount = await query('SELECT COUNT(*) FROM commentary');
        console.log(`   Commentary entries: ${commentaryCount.rows[0].count}`);

        if (parseInt(matchesCount.rows[0].count) === 0) {
            console.log('\n⚠️  No data found. Run the seed script:');
            console.log('   node migrations/seed.js\n');
            success = false;
        } else {
            console.log('\n   ✓ Data is populated\n');
        }

        // Test a sample query
        console.log('4. Testing sample query...');
        const sampleMatch = await query('SELECT id, status, match_type FROM matches LIMIT 1');
        if (sampleMatch.rows.length > 0) {
            console.log(`   ✓ Sample match: ${JSON.stringify(sampleMatch.rows[0])}\n`);
        }

        // Final status
        console.log('═'.repeat(50));
        if (success) {
            console.log('✅ Database verification PASSED');
        } else {
            console.log('❌ Database verification FAILED - see issues above');
        }
        console.log('═'.repeat(50));

    } catch (error) {
        console.error('\n❌ Verification failed:', error.message);
        console.log('\nTroubleshooting:');
        console.log('1. Check PostgreSQL is running');
        console.log('2. Verify .env database credentials');
        console.log('3. Ensure database exists: createdb cricket_scores');
        success = false;
    } finally {
        await pool.end();
    }

    return success;
}

// Run if called directly
if (require.main === module) {
    verify()
        .then(success => process.exit(success ? 0 : 1))
        .catch(() => process.exit(1));
}

module.exports = { verify };
