import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getWebsiteContact, getWebsiteFooter } from '../services/websiteApi';

const WebsiteContentContext = createContext({ footer: null, contact: null, loading: true });

export function WebsiteContentProvider({ children }) {
  const [footer, setFooter] = useState(null); const [contact, setContact] = useState(null); const [loading, setLoading] = useState(true);
  const loaded = useRef(false);
  const refresh = useCallback(async () => {
    const results = await Promise.allSettled([getWebsiteFooter(), getWebsiteContact()]);
    if (results[0].status === 'fulfilled') setFooter(results[0].value);
    if (results[1].status === 'fulfilled') setContact(results[1].value);
    setLoading(false);
  }, []);
  useEffect(() => { if (!loaded.current) { loaded.current = true; refresh(); } const onFocus = () => { if (document.visibilityState === 'visible') refresh(); }; document.addEventListener('visibilitychange', onFocus); return () => document.removeEventListener('visibilitychange', onFocus); }, [refresh]);
  return <WebsiteContentContext.Provider value={{ footer, contact, loading, refresh }}>{children}</WebsiteContentContext.Provider>;
}
export const useWebsiteContent = () => useContext(WebsiteContentContext);
