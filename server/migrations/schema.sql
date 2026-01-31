-- Cricket Scores Database Schema
-- Run with: psql -U <user> -d cricket_scores -f schema.sql

-- Enable UUID extension for better IDs (optional)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Teams table
CREATE TABLE IF NOT EXISTS teams (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    short_name VARCHAR(10) NOT NULL,
    color VARCHAR(7) DEFAULT '#000000',
    logo_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Series table
CREATE TABLE IF NOT EXISTS series (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    short_name VARCHAR(50),
    type VARCHAR(20) CHECK (type IN ('Test', 'ODI', 'T20', 'Mixed')),
    start_date DATE,
    end_date DATE,
    status VARCHAR(20) DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed')),
    match_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Series teams (junction table)
CREATE TABLE IF NOT EXISTS series_teams (
    series_id VARCHAR(50) REFERENCES series(id) ON DELETE CASCADE,
    team_id VARCHAR(50) REFERENCES teams(id) ON DELETE CASCADE,
    PRIMARY KEY (series_id, team_id)
);

-- Matches table
CREATE TABLE IF NOT EXISTS matches (
    id VARCHAR(50) PRIMARY KEY,
    status VARCHAR(20) DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'live', 'finished')),
    match_type VARCHAR(20) NOT NULL CHECK (match_type IN ('Test', 'ODI', 'T20')),
    venue VARCHAR(255),
    series_id VARCHAR(50) REFERENCES series(id) ON DELETE SET NULL,
    start_time TIMESTAMP WITH TIME ZONE,
    day INTEGER, -- For test matches
    session VARCHAR(50), -- For test matches
    home_team_id VARCHAR(50) REFERENCES teams(id),
    away_team_id VARCHAR(50) REFERENCES teams(id),
    current_innings INTEGER DEFAULT 0,
    result_winner_id VARCHAR(50) REFERENCES teams(id),
    result_margin INTEGER,
    result_margin_type VARCHAR(20) CHECK (result_margin_type IN ('runs', 'wickets', 'innings')),
    result_summary TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Innings table
CREATE TABLE IF NOT EXISTS innings (
    id SERIAL PRIMARY KEY,
    match_id VARCHAR(50) REFERENCES matches(id) ON DELETE CASCADE,
    innings_number INTEGER NOT NULL,
    batting_team_id VARCHAR(50) REFERENCES teams(id),
    runs INTEGER DEFAULT 0,
    wickets INTEGER DEFAULT 0,
    overs DECIMAL(5,1) DEFAULT 0,
    run_rate DECIMAL(5,2),
    required_run_rate DECIMAL(5,2),
    target INTEGER,
    lead INTEGER,
    extras_total INTEGER DEFAULT 0,
    extras_wides INTEGER DEFAULT 0,
    extras_no_balls INTEGER DEFAULT 0,
    extras_byes INTEGER DEFAULT 0,
    extras_leg_byes INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(match_id, innings_number)
);

-- Current batting (live match data)
CREATE TABLE IF NOT EXISTS current_batting (
    id SERIAL PRIMARY KEY,
    match_id VARCHAR(50) REFERENCES matches(id) ON DELETE CASCADE,
    player_name VARCHAR(255) NOT NULL,
    runs INTEGER DEFAULT 0,
    balls INTEGER DEFAULT 0,
    fours INTEGER DEFAULT 0,
    sixes INTEGER DEFAULT 0,
    strike_rate DECIMAL(6,2),
    is_on_strike BOOLEAN DEFAULT FALSE,
    status VARCHAR(20) DEFAULT 'batting' CHECK (status IN ('batting', 'out', 'retired')),
    position INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Current bowling (live match data)
CREATE TABLE IF NOT EXISTS current_bowling (
    id SERIAL PRIMARY KEY,
    match_id VARCHAR(50) REFERENCES matches(id) ON DELETE CASCADE,
    player_name VARCHAR(255) NOT NULL,
    overs DECIMAL(5,1) DEFAULT 0,
    maidens INTEGER DEFAULT 0,
    runs INTEGER DEFAULT 0,
    wickets INTEGER DEFAULT 0,
    economy DECIMAL(5,2),
    is_bowling BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Partnership data
CREATE TABLE IF NOT EXISTS partnerships (
    id SERIAL PRIMARY KEY,
    match_id VARCHAR(50) REFERENCES matches(id) ON DELETE CASCADE,
    runs INTEGER DEFAULT 0,
    balls INTEGER DEFAULT 0,
    batsman1_name VARCHAR(255),
    batsman2_name VARCHAR(255),
    is_current BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Recent overs (stored as JSON for flexibility)
CREATE TABLE IF NOT EXISTS recent_overs (
    id SERIAL PRIMARY KEY,
    match_id VARCHAR(50) REFERENCES matches(id) ON DELETE CASCADE,
    over_number INTEGER,
    balls JSONB NOT NULL, -- Array of ball outcomes e.g., ["1", "4", "0", "W", "2", "1"]
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ball-by-ball commentary
CREATE TABLE IF NOT EXISTS commentary (
    id SERIAL PRIMARY KEY,
    match_id VARCHAR(50) REFERENCES matches(id) ON DELETE CASCADE,
    over_number DECIMAL(5,1),
    ball_number INTEGER,
    runs INTEGER DEFAULT 0,
    text TEXT NOT NULL,
    event_type VARCHAR(20), -- 'normal', 'wicket', 'boundary', 'six'
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Scorecard batting entries
CREATE TABLE IF NOT EXISTS scorecard_batting (
    id SERIAL PRIMARY KEY,
    match_id VARCHAR(50) REFERENCES matches(id) ON DELETE CASCADE,
    innings_number INTEGER NOT NULL,
    player_name VARCHAR(255) NOT NULL,
    runs INTEGER DEFAULT 0,
    balls INTEGER DEFAULT 0,
    fours INTEGER DEFAULT 0,
    sixes INTEGER DEFAULT 0,
    strike_rate DECIMAL(6,2),
    dismissal TEXT,
    batting_position INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Scorecard bowling entries
CREATE TABLE IF NOT EXISTS scorecard_bowling (
    id SERIAL PRIMARY KEY,
    match_id VARCHAR(50) REFERENCES matches(id) ON DELETE CASCADE,
    innings_number INTEGER NOT NULL,
    player_name VARCHAR(255) NOT NULL,
    overs DECIMAL(5,1) DEFAULT 0,
    maidens INTEGER DEFAULT 0,
    runs INTEGER DEFAULT 0,
    wickets INTEGER DEFAULT 0,
    economy DECIMAL(5,2),
    bowling_position INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Fall of wickets
CREATE TABLE IF NOT EXISTS fall_of_wickets (
    id SERIAL PRIMARY KEY,
    match_id VARCHAR(50) REFERENCES matches(id) ON DELETE CASCADE,
    innings_number INTEGER NOT NULL,
    wicket_number INTEGER NOT NULL,
    runs INTEGER,
    over_number DECIMAL(5,1),
    batsman_name VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_matches_status ON matches(status);
CREATE INDEX IF NOT EXISTS idx_matches_series ON matches(series_id);
CREATE INDEX IF NOT EXISTS idx_innings_match ON innings(match_id);
CREATE INDEX IF NOT EXISTS idx_commentary_match ON commentary(match_id);
CREATE INDEX IF NOT EXISTS idx_commentary_timestamp ON commentary(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_current_batting_match ON current_batting(match_id);
CREATE INDEX IF NOT EXISTS idx_current_bowling_match ON current_bowling(match_id);

-- Update timestamp trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply update trigger to relevant tables
DROP TRIGGER IF EXISTS update_teams_updated_at ON teams;
CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON teams FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_series_updated_at ON series;
CREATE TRIGGER update_series_updated_at BEFORE UPDATE ON series FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_matches_updated_at ON matches;
CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON matches FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_innings_updated_at ON innings;
CREATE TRIGGER update_innings_updated_at BEFORE UPDATE ON innings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_current_batting_updated_at ON current_batting;
CREATE TRIGGER update_current_batting_updated_at BEFORE UPDATE ON current_batting FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_current_bowling_updated_at ON current_bowling;
CREATE TRIGGER update_current_bowling_updated_at BEFORE UPDATE ON current_bowling FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
