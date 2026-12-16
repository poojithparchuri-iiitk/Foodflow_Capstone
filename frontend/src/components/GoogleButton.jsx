import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';

// Google's own button. Needs GOOGLE_CLIENT_ID in backend/.env
export default function GoogleButton({ onCredential }) {
  const box = useRef(null);
  const callback = useRef(onCredential);
  const [clientId, setClientId] = useState(null);
  callback.current = onCredential;

  useEffect(() => { api('/config').then(c => setClientId(c.google_client_id)).catch(() => setClientId('')); }, []);

  useEffect(() => {
    if (!clientId) return;
    const draw = () => {
      window.google.accounts.id.initialize({ client_id: clientId, callback: r => callback.current(r.credential) });
      window.google.accounts.id.renderButton(box.current, { theme: 'outline', size: 'large', width: 320, text: 'continue_with' });
    };
    if (window.google?.accounts) return draw();
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = draw;
    document.head.appendChild(script);
  }, [clientId]);

  if (clientId === null) return null;
  if (!clientId) return <p className="text-center text-xs text-stone-400">Google sign-in appears after you add GOOGLE_CLIENT_ID in backend/.env</p>;
  return <div ref={box} className="flex justify-center" />;
}
