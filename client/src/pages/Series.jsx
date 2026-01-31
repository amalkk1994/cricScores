import { Link } from 'react-router-dom';
import { useSeries } from '../hooks/useSeries';
import Loading from '../components/Loading';
import Error from '../components/Error';

const Series = () => {
    const { series, loading, error } = useSeries();

    if (loading) {
        return <Loading message="Loading series..." />;
    }

    if (error) {
        return <Error message={error} />;
    }

    const getStatusStyle = (status) => {
        switch (status) {
            case 'ongoing':
                return 'bg-green-500/20 text-green-400 border-green-500/30';
            case 'upcoming':
                return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
            case 'completed':
                return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
            default:
                return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
        }
    };

    const getTypeStyle = (type) => {
        switch (type) {
            case 'Test':
                return 'bg-purple-500/20 text-purple-400';
            case 'ODI':
                return 'bg-green-500/20 text-green-400';
            case 'T20':
                return 'bg-orange-500/20 text-orange-400';
            case 'Mixed':
                return 'bg-cyan-500/20 text-cyan-400';
            default:
                return 'bg-gray-500/20 text-gray-400';
        }
    };

    const ongoingSeries = series.filter(s => s.status === 'ongoing');
    const upcomingSeries = series.filter(s => s.status === 'upcoming');
    const completedSeries = series.filter(s => s.status === 'completed');

    const SeriesCard = ({ item }) => (
        <div className="glass-card p-5 hover:shadow-2xl hover:shadow-[var(--primary)]/10 transition-all duration-300">
            <div className="flex items-start justify-between mb-3">
                <div className="flex gap-2">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-lg ${getTypeStyle(item.type)}`}>
                        {item.type}
                    </span>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-lg border ${getStatusStyle(item.status)}`}>
                        {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                    </span>
                </div>
            </div>

            <h3 className="text-lg font-bold mb-2 text-[var(--text-primary)]">{item.name}</h3>

            <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>
                        {new Date(item.startDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} - {new Date(item.endDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                </div>

                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    <span>{item.matchCount} matches</span>
                </div>
            </div>

            {/* Teams */}
            <div className="mt-4 pt-3 border-t border-white/10">
                <div className="flex flex-wrap gap-1">
                    {item.teams.slice(0, 6).map((team, index) => (
                        <span
                            key={index}
                            className="px-2 py-1 text-xs bg-[var(--bg-card-hover)] rounded-lg text-[var(--text-secondary)]"
                        >
                            {team}
                        </span>
                    ))}
                    {item.teams.length > 6 && (
                        <span className="px-2 py-1 text-xs bg-[var(--bg-card-hover)] rounded-lg text-[var(--text-secondary)]">
                            +{item.teams.length - 6} more
                        </span>
                    )}
                </div>
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 py-6">
            {/* Header */}
            <div className="text-center mb-8">
                <h1 className="text-3xl md:text-4xl font-bold mb-2">
                    <span className="gradient-text">Cricket Series</span>
                </h1>
                <p className="text-[var(--text-secondary)]">
                    Browse tournaments and bilateral series
                </p>
            </div>

            {/* Ongoing Series */}
            {ongoingSeries.length > 0 && (
                <section className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                        <h2 className="text-xl font-bold">Ongoing Series</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {ongoingSeries.map(item => (
                            <SeriesCard key={item.id} item={item} />
                        ))}
                    </div>
                </section>
            )}

            {/* Upcoming Series */}
            {upcomingSeries.length > 0 && (
                <section className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="text-xl">📅</span>
                        <h2 className="text-xl font-bold">Upcoming Series</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {upcomingSeries.map(item => (
                            <SeriesCard key={item.id} item={item} />
                        ))}
                    </div>
                </section>
            )}

            {/* Completed Series */}
            {completedSeries.length > 0 && (
                <section className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="text-xl">✓</span>
                        <h2 className="text-xl font-bold">Completed Series</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {completedSeries.map(item => (
                            <SeriesCard key={item.id} item={item} />
                        ))}
                    </div>
                </section>
            )}

            {series.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-[var(--text-secondary)]">No series found</p>
                </div>
            )}
        </div>
    );
};

export default Series;
