const RecentOvers = ({ recentOvers = [], partnership }) => {
    const getBallStyle = (ball) => {
        if (ball === 'W') return 'ball ball-wicket';
        if (ball === '6') return 'ball ball-six';
        if (ball === '4') return 'ball ball-boundary';
        if (ball === '0') return 'ball ball-dot';
        if (ball === 'Wd' || ball === 'Nb') return 'ball ball-wide';
        return 'ball ball-run';
    };

    const getBallDisplay = (ball) => {
        if (ball === 'W') return 'W';
        if (ball === 'Wd') return 'wd';
        if (ball === 'Nb') return 'nb';
        return ball;
    };

    if (!recentOvers || recentOvers.length === 0) {
        return null;
    }

    return (
        <div className="glass-card p-4">
            <h3 className="text-lg font-bold mb-4">Recent Overs</h3>

            {/* Recent overs visualization */}
            <div className="space-y-3 mb-4">
                {recentOvers.slice(0, 3).map((over, overIndex) => (
                    <div key={overIndex} className="flex items-center gap-2">
                        <span className="text-xs text-[var(--text-secondary)] w-12">
                            Over {recentOvers.length - overIndex}
                        </span>
                        <div className="flex gap-1 flex-wrap">
                            {over.map((ball, ballIndex) => (
                                <span key={ballIndex} className={getBallStyle(ball)}>
                                    {getBallDisplay(ball)}
                                </span>
                            ))}
                        </div>
                        <span className="text-xs text-[var(--text-secondary)] ml-auto">
                            {over.reduce((sum, b) => {
                                if (b === 'W' || b === 'Wd' || b === 'Nb') return sum;
                                return sum + parseInt(b) || 0;
                            }, 0)} runs
                        </span>
                    </div>
                ))}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-3 pt-3 border-t border-white/10">
                <div className="flex items-center gap-1">
                    <span className="ball ball-dot text-[10px]">0</span>
                    <span className="text-xs text-[var(--text-secondary)]">Dot</span>
                </div>
                <div className="flex items-center gap-1">
                    <span className="ball ball-boundary text-[10px]">4</span>
                    <span className="text-xs text-[var(--text-secondary)]">Four</span>
                </div>
                <div className="flex items-center gap-1">
                    <span className="ball ball-six text-[10px]">6</span>
                    <span className="text-xs text-[var(--text-secondary)]">Six</span>
                </div>
                <div className="flex items-center gap-1">
                    <span className="ball ball-wicket text-[10px]">W</span>
                    <span className="text-xs text-[var(--text-secondary)]">Wicket</span>
                </div>
            </div>

            {/* Partnership */}
            {partnership && (
                <div className="mt-4 pt-4 border-t border-white/10">
                    <h4 className="text-sm font-medium mb-2 text-[var(--text-secondary)]">Current Partnership</h4>
                    <div className="flex justify-between items-center">
                        <span className="text-[var(--text-primary)]">
                            {partnership.batsman1} & {partnership.batsman2}
                        </span>
                        <span className="text-lg font-bold text-[var(--accent)]">
                            {partnership.runs} ({partnership.balls})
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RecentOvers;
