// Helper that calls the backend and shows loading and errors

import { useEffect, useState } from 'react';
const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token') || sessionStorage.getItem('token');
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      body: body && JSON.stringify(body),
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running.');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) {
    localStorage.clear();
    sessionStorage.clear();
    location.href = '/login';
  }
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

// Loads data for a page; run() performs an action, then reloads
export function useData(path) {
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [note, setNote] = useState('');
  const load = () =>
    api(path)
      .then(setData)
      .catch((e) => setError(e.message));
  useEffect(() => {
    setData(null);
    setError('');
    load();
  }, [path]);
  const run = async (action, done = 'Saved') => {
    setError('');
    setNote('');
    try {
      await action();
      setNote(done);
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  };
  const status = (
    <>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {note && <p className="ok">{note}</p>}
      {!data && !error && <p>Loading…</p>}
    </>
  );
  return { data, run, status };
}
export const form = (e) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.target));
};
