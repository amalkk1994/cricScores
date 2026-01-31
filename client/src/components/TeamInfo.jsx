const TeamInfo = ({ team, score, isChasing = false }) => {
    const getTeamInitials = (name) => {
        return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 3);
    };

    return (
        <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
                {/* Team Color Badge */}
                <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-lg"
                    style={{
                        background: `linear-gradient(135deg, ${team.color || '#0d7377'} 0%, ${team.color || '#0d7377'}88 100%)`
                    }}
                >
                    {team.shortName || getTeamInitials(team.name)}
                </div>

                {/* Team Name */}
                <div>
                    <span className="font-medium text-[var(--text-primary)]">
                        {team.name}
                    </span>
                    {isChasing && (
                        <span className="ml-2 text-xs text-[var(--text-secondary)]">(chasing)</span>
                    )}
                </div>
            </div>

            {/* Score */}
            {score && (
                <div className="text-right">
                    <span className="text-xl font-bold text-[var(--text-primary)]">
                        {score.runs}/{score.wickets}
                    </span>
                    <span className="text-sm text-[var(--text-secondary)] ml-2">
                        ({score.overs} ov)
                    </span>
                </div>
            )}
        </div>
    );
};

export default TeamInfo;
