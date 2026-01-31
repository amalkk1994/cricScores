// API Service layer for cricket scores
const API_BASE = '/api';

export const fetchMatches = async (status = null) => {
    const url = status ? `${API_BASE}/matches?status=${status}` : `${API_BASE}/matches`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch matches');
    return response.json();
};

export const fetchMatchById = async (id) => {
    const response = await fetch(`${API_BASE}/matches/${id}`);
    if (!response.ok) throw new Error('Failed to fetch match details');
    return response.json();
};

export const fetchSeries = async (status = null, type = null) => {
    let url = `${API_BASE}/series`;
    const params = [];
    if (status) params.push(`status=${status}`);
    if (type) params.push(`type=${type}`);
    if (params.length > 0) url += `?${params.join('&')}`;

    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch series');
    return response.json();
};

export const fetchSeriesById = async (id) => {
    const response = await fetch(`${API_BASE}/series/${id}`);
    if (!response.ok) throw new Error('Failed to fetch series details');
    return response.json();
};
