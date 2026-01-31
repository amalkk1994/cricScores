const MatchStatus = ({ status, matchType }) => {
    const getStatusStyles = () => {
        switch (status) {
            case 'live':
                return 'bg-red-500/20 text-red-400 border-red-500/30';
            case 'upcoming':
                return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
            case 'finished':
                return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
            default:
                return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
        }
    };

    const getMatchTypeStyles = () => {
        switch (matchType) {
            case 'Test':
                return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
            case 'ODI':
                return 'bg-green-500/20 text-green-400 border-green-500/30';
            case 'T20':
                return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
            default:
                return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
        }
    };

    return (
        <div className="flex items-center gap-2">
            <span className={`px-2 py-1 text-xs font-semibold rounded-lg border ${getMatchTypeStyles()}`}>
                {matchType}
            </span>
            <span className={`px-2 py-1 text-xs font-semibold rounded-lg border flex items-center gap-1 ${getStatusStyles()}`}>
                {status === 'live' && (
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                )}
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
        </div>
    );
};

export default MatchStatus;
