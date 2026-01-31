import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLiveMatch } from '../hooks/useLiveMatch';
import MatchStatus from '../components/MatchStatus';
import TeamInfo from '../components/TeamInfo';
import Commentary from '../components/Commentary';
import ScoreBoard from '../components/ScoreBoard';
import RecentOvers from '../components/RecentOvers';
import Loading from '../components/Loading';
import Error from '../components/Error';

const MatchDetails = () => {
    const { id } = useParams();
    const { match, loading, error, refetch, connectionStatus, isLive } = useLiveMatch(id);
    const [activeTab, setActiveTab] = useState('commentary');

    // Connection status indicator component
    const ConnectionIndicator = () => {
        if (match?.status !== 'live') return null;

        const statusConfig = {
            connected: { color: 'bg-green-500', text: '● Live', animate: true },
            connecting: { color: 'bg-yellow-500', text: '◌ Connecting...', animate: false },
            reconnecting: { color: 'bg-orange-500', text: '↻ Reconnecting...', animate: false },
            polling: { color: 'bg-blue-500', text: '○ Polling', animate: false },
            error: { color: 'bg-red-500', text: '✕ Disconnected', animate: false }
        };

        const config = statusConfig[connectionStatus] || statusConfig.connecting;

        return (
            <span className={`inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-full ${config.color} text-white`}>
                {config.animate && (
                    <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                )}
                {config.text}
            </span>
        );
    };

    if (loading && !match) {
        return <Loading message="Loading match details..." />;
    }

    if (error) {
        return <Error message={error} onRetry={refetch} />;
    }

    if (!match) {
        return <Error message="Match not found" />;
    }

    const { status, matchType, venue, series, teams, innings, result, batting, bowling, recentOvers, partnership, commentary, scorecard } = match;

    // Get current innings data
    const currentInnings = innings?.[innings.length - 1];

    const tabs = [
        { id: 'commentary', label: 'Commentary' },
        { id: 'scorecard', label: 'Scorecard' },
        { id: 'info', label: 'Info' },
    ];

    // Get score for each team
    const getTeamScore = (teamId) => {
        const teamInnings = innings?.filter(inn => inn.battingTeam === teamId) || [];
        if (teamInnings.length === 0) return null;
        const lastInnings = teamInnings[teamInnings.length - 1];
        return {
            runs: lastInnings.runs,
            wickets: lastInnings.wickets,
            overs: lastInnings.overs
        };
    };

    const homeScore = getTeamScore(teams.home.id);
    const awayScore = getTeamScore(teams.away.id);

    return (
        <div className="max-w-7xl mx-auto px-4 py-6">
            {/* Back Button */}
            <Link
                to="/"
                className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] mb-4 transition-colors"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Matches
            </Link>

            {/* Match Header */}
            <div className="glass-card p-6 mb-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <MatchStatus status={status} matchType={matchType} />
                    <ConnectionIndicator />
                </div>

                <div className="mb-4">
                    <Link to={`/series`} className="text-sm font-medium text-[var(--primary)] hover:underline">
                        {series?.name}
                    </Link>
                    <p className="text-sm text-[var(--text-secondary)]">{venue}</p>
                </div>

                {/* Teams with Scores */}
                <div className="space-y-2 border-t border-white/10 pt-4">
                    <TeamInfo team={teams.home} score={homeScore} />
                    <TeamInfo team={teams.away} score={awayScore} />
                </div>

                {/* Match Status/Result */}
                {result ? (
                    <div className="mt-4 p-3 bg-[var(--accent)]/10 rounded-xl border border-[var(--accent)]/20">
                        <p className="text-center font-medium text-[var(--accent)]">{result.summary}</p>
                    </div>
                ) : status === 'live' && currentInnings?.target ? (
                    <div className="mt-4 p-3 bg-[var(--primary)]/10 rounded-xl border border-[var(--primary)]/20">
                        <p className="text-center text-sm">
                            <span className="font-bold text-[var(--text-primary)]">
                                {currentInnings.target - currentInnings.runs} runs needed
                            </span>
                            <span className="text-[var(--text-secondary)]"> from </span>
                            <span className="font-bold text-[var(--text-primary)]">
                                {matchType === 'T20' ? Math.ceil((20 - currentInnings.overs) * 6) : Math.ceil((50 - currentInnings.overs) * 6)} balls
                            </span>
                            {currentInnings.requiredRunRate && (
                                <span className="text-[var(--text-secondary)]"> • RRR: {currentInnings.requiredRunRate}</span>
                            )}
                        </p>
                    </div>
                ) : null}
            </div>

            {/* Live Match Info */}
            {status === 'live' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                    {/* Current Batsmen */}
                    {batting && batting.length > 0 && (
                        <div className="glass-card p-4">
                            <h3 className="text-lg font-bold mb-3">Batting</h3>
                            <div className="space-y-3">
                                {batting.map((batter, index) => (
                                    <div key={index} className="flex justify-between items-center">
                                        <div className="flex items-center gap-2">
                                            {batter.isOnStrike && (
                                                <span className="w-2 h-2 bg-[var(--accent)] rounded-full"></span>
                                            )}
                                            <span className={`font-medium ${batter.isOnStrike ? 'text-[var(--accent)]' : ''}`}>
                                                {batter.name}
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <span className="font-bold">{batter.runs}</span>
                                            <span className="text-[var(--text-secondary)] text-sm"> ({batter.balls})</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Current Bowler */}
                    {bowling && bowling.length > 0 && (
                        <div className="glass-card p-4">
                            <h3 className="text-lg font-bold mb-3">Bowling</h3>
                            <div className="space-y-3">
                                {bowling.map((bowler, index) => (
                                    <div key={index} className="flex justify-between items-center">
                                        <span className="font-medium">{bowler.name}</span>
                                        <div className="text-right">
                                            <span className="font-bold">{bowler.wickets}-{bowler.runs}</span>
                                            <span className="text-[var(--text-secondary)] text-sm"> ({bowler.overs})</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Recent Overs */}
                    <RecentOvers recentOvers={recentOvers} partnership={partnership} />
                </div>
            )}

            {/* Tabs */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-6 py-3 rounded-xl font-medium whitespace-nowrap transition-all duration-300 ${activeTab === tab.id
                            ? 'bg-[var(--primary)] text-white shadow-lg shadow-[var(--primary)]/30'
                            : 'bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] border border-white/10'
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div>
                {activeTab === 'commentary' && (
                    <div className="glass-card p-4">
                        <h3 className="text-xl font-bold mb-4">Ball-by-Ball Commentary</h3>
                        <Commentary commentary={commentary} />
                    </div>
                )}

                {activeTab === 'scorecard' && (
                    <ScoreBoard scorecard={scorecard} teams={teams} />
                )}

                {activeTab === 'info' && (
                    <div className="glass-card p-6">
                        <h3 className="text-xl font-bold mb-4">Match Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h4 className="text-[var(--text-secondary)] text-sm mb-1">Match Type</h4>
                                <p className="font-medium">{matchType}</p>
                            </div>
                            <div>
                                <h4 className="text-[var(--text-secondary)] text-sm mb-1">Series</h4>
                                <p className="font-medium">{series?.name}</p>
                            </div>
                            <div>
                                <h4 className="text-[var(--text-secondary)] text-sm mb-1">Venue</h4>
                                <p className="font-medium">{venue}</p>
                            </div>
                            <div>
                                <h4 className="text-[var(--text-secondary)] text-sm mb-1">Start Time</h4>
                                <p className="font-medium">
                                    {new Date(match.startTime).toLocaleString('en-IN', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MatchDetails;
