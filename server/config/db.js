const { Pool } = require('pg');

// Build connection config
const getPoolConfig = () => {
    // Use DATABASE_URL if provided
    if (process.env.DATABASE_URL) {
        return { connectionString: process.env.DATABASE_URL };
    }

    // Check if password is set - if so, use TCP connection
    if (process.env.DB_PASSWORD) {
        return {
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT) || 5432,
            database: process.env.DB_NAME || 'cricket_scores',
            user: process.env.DB_USER || process.env.USER || 'postgres',
            password: process.env.DB_PASSWORD,
            max: 20,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 2000,
        };
    }

    // No password - use Unix socket for peer authentication
    return {
        host: '/var/run/postgresql', // Unix socket path
        database: process.env.DB_NAME || 'cricket_scores',
        user: process.env.DB_USER || process.env.USER || 'postgres',
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
    };
};

const pool = new Pool(getPoolConfig());

// Test connection on startup
pool.on('connect', () => {
    console.log('🔌 Connected to PostgreSQL database');
});

pool.on('error', (err) => {
    console.error('❌ Unexpected error on idle PostgreSQL client', err);
});

// Query helper with logging in development
const query = async (text, params) => {
    const start = Date.now();
    try {
        const result = await pool.query(text, params);
        const duration = Date.now() - start;
        if (process.env.NODE_ENV === 'development') {
            console.log('📊 Query executed', { text: text.substring(0, 50), duration: `${duration}ms`, rows: result.rowCount });
        }
        return result;
    } catch (error) {
        console.error('❌ Query error:', error.message);
        throw error;
    }
};

// Get a client for transactions
const getClient = () => pool.connect();

module.exports = {
    pool,
    query,
    getClient,
};
