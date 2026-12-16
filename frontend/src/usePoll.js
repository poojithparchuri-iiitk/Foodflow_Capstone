import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

// Loads a URL and reloads it every `ms` milliseconds (0 = only once)
export function usePoll(path, ms = 3000) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      setData(await api(path));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, [path]);

  useEffect(() => {
    setData(null);
    reload();
    if (!ms) return undefined;
    const timer = setInterval(reload, ms);
    return () => clearInterval(timer);
  }, [reload, ms]);

  return { data, error, reload };
}
