import { useEffect, useState } from 'react';

// Routing a hash: tasto indietro e link condivisibili senza configurare GitHub Pages.
function read() {
  const [path, query] = window.location.hash.slice(1).split('?');
  return { path: path || '/', params: new URLSearchParams(query) };
}

export function useRoute() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export function href(path: string, params?: Record<string, string>) {
  const query = params ? `?${new URLSearchParams(params)}` : '';
  return `#${path}${query}`;
}
