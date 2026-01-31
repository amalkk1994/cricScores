import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchMatchById } from '../services/api';

const API_BASE = '/api';

/**
 * Hook for live match updates using SSE with fallback to polling
 * @param {string} matchId - Match ID to subscribe to
 * @param {object} options - Configuration options
 * @returns {object} - Match data, connection status, loading state, error
 */
export const useLiveMatch = (matchId, options = {}) => {
    const {
        pollInterval = 10000,
        enableSSE = true
    } = options;

    const [match, setMatch] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [connectionStatus, setConnectionStatus] = useState('connecting'); // 'connected' | 'connecting' | 'reconnecting' | 'polling' | 'error'

    const eventSourceRef = useRef(null);
    const reconnectTimeoutRef = useRef(null);
    const reconnectAttempts = useRef(0);
    const maxReconnectAttempts = 5;
    const isLiveMatch = useRef(false);

    // Fetch initial match data
    const fetchInitialData = useCallback(async () => {
        if (!matchId) return null;

        try {
            const data = await fetchMatchById(matchId);
            const matchData = data.data || null;
            setMatch(matchData);
            setError(null);
            isLiveMatch.current = matchData?.status === 'live';
            return matchData;
        } catch (err) {
            setError(err.message);
            return null;
        } finally {
            setLoading(false);
        }
    }, [matchId]);

    // Setup SSE connection
    const setupSSE = useCallback(() => {
        if (!matchId || !enableSSE || !isLiveMatch.current) {
            return false;
        }

        // Close existing connection
        if (eventSourceRef.current) {
            eventSourceRef.current.close();
        }

        setConnectionStatus('connecting');

        try {
            const eventSource = new EventSource(`${API_BASE}/matches/${matchId}/live`);
            eventSourceRef.current = eventSource;

            eventSource.addEventListener('connected', (e) => {
                const data = JSON.parse(e.data);
                console.log('🔌 SSE Connected:', data.message);
                setConnectionStatus('connected');
                reconnectAttempts.current = 0;

                if (data.match) {
                    setMatch(prevMatch => ({
                        ...prevMatch,
                        ...data.match
                    }));
                }
            });

            eventSource.addEventListener('scoreUpdate', (e) => {
                const data = JSON.parse(e.data);
                setMatch(prevMatch => ({
                    ...prevMatch,
                    ...data
                }));
            });

            eventSource.addEventListener('matchEnded', (e) => {
                const data = JSON.parse(e.data);
                setMatch(prevMatch => ({
                    ...prevMatch,
                    ...data
                }));
                isLiveMatch.current = false;
                eventSource.close();
            });

            eventSource.onerror = () => {
                console.warn('⚠️ SSE connection error');
                eventSource.close();

                if (reconnectAttempts.current < maxReconnectAttempts) {
                    reconnectAttempts.current++;
                    setConnectionStatus('reconnecting');

                    // Exponential backoff
                    const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
                    console.log(`🔄 Reconnecting in ${delay}ms (attempt ${reconnectAttempts.current}/${maxReconnectAttempts})`);

                    reconnectTimeoutRef.current = setTimeout(() => {
                        setupSSE();
                    }, delay);
                } else {
                    console.warn('❌ Max reconnection attempts reached, falling back to polling');
                    setConnectionStatus('polling');
                }
            };

            return true;
        } catch (err) {
            console.error('Failed to setup SSE:', err);
            setConnectionStatus('polling');
            return false;
        }
    }, [matchId, enableSSE]);

    // Polling fallback
    useEffect(() => {
        if (connectionStatus !== 'polling' || !matchId) return;

        const interval = setInterval(async () => {
            try {
                const data = await fetchMatchById(matchId);
                setMatch(data.data || null);
                setError(null);
            } catch (err) {
                setError(err.message);
            }
        }, pollInterval);

        return () => clearInterval(interval);
    }, [connectionStatus, matchId, pollInterval]);

    // Main effect
    useEffect(() => {
        let mounted = true;

        const init = async () => {
            const matchData = await fetchInitialData();

            if (!mounted) return;

            // Only setup SSE for live matches
            if (matchData?.status === 'live' && enableSSE) {
                const sseStarted = setupSSE();
                if (!sseStarted) {
                    setConnectionStatus('polling');
                }
            } else {
                setConnectionStatus(matchData?.status === 'live' ? 'polling' : 'connected');
            }
        };

        init();

        return () => {
            mounted = false;
            if (eventSourceRef.current) {
                eventSourceRef.current.close();
            }
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }
        };
    }, [matchId, enableSSE, fetchInitialData, setupSSE]);

    // Manual refetch function
    const refetch = useCallback(async () => {
        setLoading(true);
        await fetchInitialData();
    }, [fetchInitialData]);

    return {
        match,
        loading,
        error,
        connectionStatus,
        refetch,
        isLive: isLiveMatch.current && connectionStatus === 'connected'
    };
};
