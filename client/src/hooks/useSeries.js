import { useState, useEffect } from 'react';
import { fetchSeries } from '../services/api';

export const useSeries = (status = null, type = null) => {
    const [series, setSeries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadSeries = async () => {
            try {
                const data = await fetchSeries(status, type);
                setSeries(data.data || []);
                setError(null);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadSeries();
    }, [status, type]);

    return { series, loading, error };
};
