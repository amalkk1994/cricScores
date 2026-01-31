const ScoreBoard = ({ scorecard, teams }) => {
    if (!scorecard) {
        return (
            <div className="text-center py-8 text-[var(--text-secondary)]">
                Scorecard not available
            </div>
        );
    }

    const renderBattingTable = (batting, teamId) => {
        const team = teams.home.id === teamId ? teams.home : teams.away;

        return (
            <div className="mb-6">
                <h4 className="text-lg font-bold mb-3 flex items-center gap-2">
                    <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: team.color }}
                    />
                    {team.name} - Batting
                </h4>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-[var(--text-secondary)] border-b border-white/10">
                                <th className="text-left py-2 font-medium">Batter</th>
                                <th className="text-right py-2 font-medium">R</th>
                                <th className="text-right py-2 font-medium">B</th>
                                <th className="text-right py-2 font-medium">4s</th>
                                <th className="text-right py-2 font-medium">6s</th>
                                <th className="text-right py-2 font-medium">SR</th>
                            </tr>
                        </thead>
                        <tbody>
                            {batting.map((batter, index) => (
                                <tr
                                    key={index}
                                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                                >
                                    <td className="py-3">
                                        <div>
                                            <span className={`font-medium ${batter.dismissal === 'batting' || batter.dismissal === 'not out' ? 'text-[var(--accent)]' : ''}`}>
                                                {batter.name}
                                                {(batter.dismissal === 'batting' || batter.dismissal === 'not out') && ' *'}
                                            </span>
                                            {batter.dismissal && batter.dismissal !== 'batting' && batter.dismissal !== 'not out' && (
                                                <p className="text-xs text-[var(--text-secondary)]">{batter.dismissal}</p>
                                            )}
                                        </div>
                                    </td>
                                    <td className="text-right py-3 font-bold">{batter.runs}</td>
                                    <td className="text-right py-3">{batter.balls}</td>
                                    <td className="text-right py-3">{batter.fours}</td>
                                    <td className="text-right py-3">{batter.sixes}</td>
                                    <td className="text-right py-3">{batter.strikeRate?.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    const renderBowlingTable = (bowling, teamId) => {
        const team = teams.home.id === teamId ? teams.home : teams.away;

        return (
            <div className="mb-6">
                <h4 className="text-lg font-bold mb-3 flex items-center gap-2">
                    <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: team.color }}
                    />
                    {team.name} - Bowling
                </h4>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-[var(--text-secondary)] border-b border-white/10">
                                <th className="text-left py-2 font-medium">Bowler</th>
                                <th className="text-right py-2 font-medium">O</th>
                                <th className="text-right py-2 font-medium">M</th>
                                <th className="text-right py-2 font-medium">R</th>
                                <th className="text-right py-2 font-medium">W</th>
                                <th className="text-right py-2 font-medium">Econ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bowling.map((bowler, index) => (
                                <tr
                                    key={index}
                                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                                >
                                    <td className="py-3 font-medium">{bowler.name}</td>
                                    <td className="text-right py-3">{bowler.overs}</td>
                                    <td className="text-right py-3">{bowler.maidens}</td>
                                    <td className="text-right py-3">{bowler.runs}</td>
                                    <td className="text-right py-3 font-bold text-[var(--accent)]">{bowler.wickets}</td>
                                    <td className="text-right py-3">{bowler.economy?.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-8">
            {/* First Innings */}
            {scorecard.innings1 && (
                <div className="glass-card p-4">
                    <h3 className="text-xl font-bold mb-4 gradient-text">1st Innings</h3>
                    {renderBattingTable(scorecard.innings1.batting, scorecard.innings1.battingTeam)}
                    {scorecard.innings1.bowling && renderBowlingTable(
                        scorecard.innings1.bowling,
                        scorecard.innings1.battingTeam === teams.home.id ? teams.away.id : teams.home.id
                    )}
                </div>
            )}

            {/* Second Innings */}
            {scorecard.innings2 && (
                <div className="glass-card p-4">
                    <h3 className="text-xl font-bold mb-4 gradient-text">2nd Innings</h3>
                    {renderBattingTable(scorecard.innings2.batting, scorecard.innings2.battingTeam)}
                    {scorecard.innings2.bowling && renderBowlingTable(
                        scorecard.innings2.bowling,
                        scorecard.innings2.battingTeam === teams.home.id ? teams.away.id : teams.home.id
                    )}
                </div>
            )}
        </div>
    );
};

export default ScoreBoard;
