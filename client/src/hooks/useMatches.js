import { useState, useEffect, useCallback } from 'react';
import { fetchMatches } from '../services/api';

export const useMatches = (status = null, pollInterval = 30000) => {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadMatches = useCallback(async () => {
        try {
            const data = await fetchMatches(status);
            setMatches(data.data || []);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [status]);

    useEffect(() => {
        loadMatches();

        // Polling for live updates
        const interval = setInterval(loadMatches, pollInterval);
        return () => clearInterval(interval);
    }, [loadMatches, pollInterval]);

    return { matches, loading, error, refetch: loadMatches };
};
