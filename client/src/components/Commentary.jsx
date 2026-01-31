const Commentary = ({ commentary = [] }) => {
    if (!commentary || commentary.length === 0) {
        return (
            <div className="text-center py-8 text-[var(--text-secondary)]">
                No commentary available yet
            </div>
        );
    }

    const getBallHighlight = (text) => {
        const lowerText = text.toLowerCase();
        if (lowerText.includes('six')) return 'border-l-purple-500 bg-purple-500/5';
        if (lowerText.includes('four')) return 'border-l-green-500 bg-green-500/5';
        if (lowerText.includes('wicket') || lowerText.includes('out')) return 'border-l-red-500 bg-red-500/5';
        if (lowerText.includes('no run') || lowerText.includes('dot')) return 'border-l-gray-500 bg-gray-500/5';
        return 'border-l-[var(--primary)] bg-[var(--primary)]/5';
    };

    return (
        <div className="space-y-3">
            {commentary.map((item, index) => (
                <div
                    key={index}
                    className={`p-4 rounded-xl border-l-4 ${getBallHighlight(item.text)}`}
                >
                    <div className="flex items-center gap-2 mb-2">
                        <span className="px-2 py-1 text-xs font-bold bg-[var(--bg-card)] rounded-lg">
                            {item.over}
                        </span>
                        {item.runs > 0 && (
                            <span className={`px-2 py-1 text-xs font-bold rounded-lg ${item.runs === 6 ? 'bg-purple-500/20 text-purple-400' :
                                    item.runs === 4 ? 'bg-green-500/20 text-green-400' :
                                        'bg-blue-500/20 text-blue-400'
                                }`}>
                                {item.runs} {item.runs === 1 ? 'run' : 'runs'}
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-[var(--text-primary)]">{item.text}</p>
                </div>
            ))}
        </div>
    );
};

export default Commentary;
