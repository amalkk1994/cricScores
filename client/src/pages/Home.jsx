import { useState } from 'react';
import { useMatches } from '../hooks/useMatches';
import MatchCard from '../components/MatchCard';
import Loading from '../components/Loading';
import Error from '../components/Error';

const Home = () => {
    const [filter, setFilter] = useState(null);
    const { matches, loading, error, refetch } = useMatches(filter);

    const filters = [
        { value: null, label: 'All' },
        { value: 'live', label: '🔴 Live' },
        { value: 'upcoming', label: '📅 Upcoming' },
        { value: 'finished', label: '✓ Finished' },
    ];

    if (loading && matches.length === 0) {
        return <Loading message="Fetching matches..." />;
    }

    if (error) {
        return <Error message={error} onRetry={refetch} />;
    }

    const liveMatches = matches.filter(m => m.status === 'live');
    const upcomingMatches = matches.filter(m => m.status === 'upcoming');
    const finishedMatches = matches.filter(m => m.status === 'finished');

    return (
        <div className="max-w-7xl mx-auto px-4 py-6">
            {/* Hero Section */}
            <div className="text-center mb-8">
                <h1 className="text-3xl md:text-4xl font-bold mb-2">
                    <span className="gradient-text">Live Cricket Scores</span>
                </h1>
                <p className="text-[var(--text-secondary)]">
                    Stay updated with real-time match scores and statistics
                </p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap justify-center gap-2 mb-8">
                {filters.map(({ value, label }) => (
                    <button
                        key={label}
                        onClick={() => setFilter(value)}
                        className={`px-4 py-2 rounded-xl font-medium transition-all duration-300 ${filter === value
                                ? 'bg-[var(--primary)] text-white shadow-lg shadow-[var(--primary)]/30'
                                : 'bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] border border-white/10'
                            }`}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {/* Live Matches Section */}
            {(filter === null || filter === 'live') && liveMatches.length > 0 && (
                <section className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                        <h2 className="text-xl font-bold">Live Matches</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {liveMatches.map(match => (
                            <MatchCard key={match.id} match={match} />
                        ))}
                    </div>
                </section>
            )}

            {/* Upcoming Matches Section */}
            {(filter === null || filter === 'upcoming') && upcomingMatches.length > 0 && (
                <section className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="text-xl">📅</span>
                        <h2 className="text-xl font-bold">Upcoming Matches</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {upcomingMatches.map(match => (
                            <MatchCard key={match.id} match={match} />
                        ))}
                    </div>
                </section>
            )}

            {/* Finished Matches Section */}
            {(filter === null || filter === 'finished') && finishedMatches.length > 0 && (
                <section className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="text-xl">✓</span>
                        <h2 className="text-xl font-bold">Recent Results</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {finishedMatches.map(match => (
                            <MatchCard key={match.id} match={match} />
                        ))}
                    </div>
                </section>
            )}

            {matches.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-[var(--text-secondary)]">No matches found</p>
                </div>
            )}
        </div>
    );
};

export default Home;
