import { Link } from 'react-router-dom';
import MatchStatus from './MatchStatus';
import TeamInfo from './TeamInfo';

const MatchCard = ({ match }) => {
    const { id, status, matchType, venue, series, teams, innings, result, day, session } = match;

    // Get score for each team
    const getTeamScore = (teamId) => {
        const teamInnings = innings?.filter(inn => inn.battingTeam === teamId) || [];
        if (teamInnings.length === 0) return null;

        // For Test matches, combine innings
        if (matchType === 'Test' && teamInnings.length > 1) {
            const totalRuns = teamInnings.reduce((sum, inn) => sum + inn.runs, 0);
            const lastInnings = teamInnings[teamInnings.length - 1];
            return {
                runs: totalRuns,
                wickets: lastInnings.wickets,
                overs: lastInnings.overs,
                display: `${teamInnings[0].runs} & ${lastInnings.runs}/${lastInnings.wickets}`
            };
        }

        const lastInnings = teamInnings[teamInnings.length - 1];
        return {
            runs: lastInnings.runs,
            wickets: lastInnings.wickets,
            overs: lastInnings.overs
        };
    };

    const homeScore = getTeamScore(teams.home.id);
    const awayScore = getTeamScore(teams.away.id);

    // Determine who is chasing
    const currentInning = innings?.[innings.length - 1];
    const isHomeChasing = currentInning?.battingTeam === teams.home.id && currentInning?.target;
    const isAwayChasing = currentInning?.battingTeam === teams.away.id && currentInning?.target;

    return (
        <Link to={`/match/${id}`} className="block">
            <div className="glass-card p-4 hover:shadow-2xl hover:shadow-[var(--primary)]/10 cursor-pointer">
                {/* Header */}
                <div className="flex items-center justify-between mb-3">
                    <MatchStatus status={status} matchType={matchType} />
                    {status === 'live' && matchType === 'Test' && day && (
                        <span className="text-xs text-[var(--text-secondary)]">
                            Day {day} • {session}
                        </span>
                    )}
                </div>

                {/* Series & Venue */}
                <div className="mb-3">
                    <p className="text-sm font-medium text-[var(--primary)]">{series?.name}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{venue}</p>
                </div>

                {/* Teams */}
                <div className="space-y-1 border-t border-white/5 pt-3">
                    <TeamInfo
                        team={teams.home}
                        score={homeScore}
                        isChasing={isHomeChasing}
                    />
                    <TeamInfo
                        team={teams.away}
                        score={awayScore}
                        isChasing={isAwayChasing}
                    />
                </div>

                {/* Result or Match Info */}
                <div className="mt-3 pt-3 border-t border-white/5">
                    {result ? (
                        <p className="text-sm font-medium text-[var(--accent)]">
                            {result.summary}
                        </p>
                    ) : status === 'live' && currentInning?.target ? (
                        <p className="text-sm text-[var(--text-secondary)]">
                            Need {currentInning.target - currentInning.runs} runs from {Math.ceil((20 - currentInning.overs) * 6)} balls
                            {currentInning.requiredRunRate && ` • RRR: ${currentInning.requiredRunRate}`}
                        </p>
                    ) : status === 'live' && currentInning?.lead ? (
                        <p className="text-sm text-[var(--text-secondary)]">
                            Lead by {currentInning.lead} runs
                        </p>
                    ) : status === 'upcoming' ? (
                        <p className="text-sm text-[var(--text-secondary)]">
                            {new Date(match.startTime).toLocaleString('en-IN', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </p>
                    ) : null}
                </div>
            </div>
        </Link>
    );
};

export default MatchCard;
