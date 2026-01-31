const Loading = ({ message = 'Loading...' }) => {
    return (
        <div className="flex flex-col items-center justify-center py-16">
            <div className="relative w-16 h-16 mb-4">
                {/* Spinning cricket ball */}
                <div className="absolute inset-0 rounded-full border-4 border-[var(--primary)]/20"></div>
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[var(--primary)] animate-spin"></div>
                <div className="absolute inset-2 flex items-center justify-center text-2xl">
                    🏏
                </div>
            </div>
            <p className="text-[var(--text-secondary)] animate-pulse">{message}</p>
        </div>
    );
};

export default Loading;
