import { useState, useEffect, useCallback } from 'react';
import { fetchMatchById } from '../services/api';

export const useMatchDetails = (matchId, pollInterval = 10000) => {
    const [match, setMatch] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadMatch = useCallback(async () => {
        if (!matchId) return;
        try {
            const data = await fetchMatchById(matchId);
            setMatch(data.data || null);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [matchId]);

    useEffect(() => {
        loadMatch();

        // Poll for live updates (more frequently for match details)
        const interval = setInterval(loadMatch, pollInterval);
        return () => clearInterval(interval);
    }, [loadMatch, pollInterval]);

    return { match, loading, error, refetch: loadMatch };
};
