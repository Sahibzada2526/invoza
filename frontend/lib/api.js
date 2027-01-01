'use client';

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('invoza-token');
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  if (response.status === 401) {
    throw new Error('Not authorized');
  }
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return response.json();
}

export function getApiToken() {
  return localStorage.getItem('invoza-token');
}

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
