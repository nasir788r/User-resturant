import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { getWebsitePopup } from '../../services/websiteApi';
import { safeWebsiteUrl } from '../../utils/safeWebsiteUrl';

const valid = popup => popup?.isActive && popup?.id && popup.title && (!popup.startAt || Date.parse(popup.startAt) <= Date.now()) && (!popup.expiresAt || Date.parse(popup.expiresAt) > Date.now());
export default function WebsitePopup() {
  const [popup, setPopup] = useState(null); const [open, setOpen] = useState(false); const button = useRef(null); const previous = useRef(null); const navigate = useNavigate();
  useEffect(() => { let active = true; getWebsitePopup().then(data => { if (active && valid(data) && !sessionStorage.getItem(`zaykaos-popup:${data.id}`)) setPopup(data); }).catch(() => {}); return () => { active = false; }; }, []);
  useEffect(() => { if (!popup) return; const timer = setTimeout(() => { if (valid(popup) && !sessionStorage.getItem(`zaykaos-popup:${popup.id}`)) { previous.current = document.activeElement; setOpen(true); } }, 3000); return () => clearTimeout(timer); }, [popup]);
  useEffect(() => { if (!open) return; const overflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; button.current?.focus(); const keydown = event => { if (event.key === 'Escape') dismiss(); }; document.addEventListener('keydown', keydown); return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', keydown); previous.current?.focus?.(); }; }, [open]);
  function dismiss() { if (popup?.id) sessionStorage.setItem(`zaykaos-popup:${popup.id}`, 'dismissed'); setOpen(false); }
  function action() { const url = safeWebsiteUrl(popup.buttonUrl); if (!url) return; dismiss(); if (url.startsWith('/')) navigate(url); else window.location.assign(url); }
  if (!open || !popup) return null;
  const actionUrl = safeWebsiteUrl(popup.buttonUrl); const image = safeWebsiteUrl(popup.imageUrl);
  return <div className="fixed inset-0 z-[100] grid place-items-center bg-[#060c20]/70 p-4" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="popup-title" className="relative w-full max-w-[390px] overflow-hidden rounded-3xl p-6 shadow-2xl" style={{ backgroundColor: popup.backgroundColor || '#F7EFE3', color: popup.textColor || '#171717' }}><button ref={button} type="button" onClick={dismiss} aria-label="Close promotion" className="absolute right-3 top-3 rounded-full bg-black/10 p-2 hover:bg-black/20"><X className="h-4 w-4" /></button>{image && <img src={image} alt="" onError={event => { event.currentTarget.style.display = 'none'; }} className="mb-5 h-40 w-full rounded-2xl object-cover" />}<p className="text-xs font-semibold uppercase tracking-[.18em] opacity-70">{popup.type}</p><h2 id="popup-title" className="mt-2 font-serif text-3xl leading-tight">{popup.title}</h2>{popup.description && <p className="mt-3 text-sm leading-6 opacity-80">{popup.description}</p>}{popup.buttonText && actionUrl && <button type="button" onClick={action} className="mt-6 rounded-full px-5 py-3 text-sm font-semibold text-white" style={{ backgroundColor: popup.buttonColor || '#78482E' }}>{popup.buttonText}</button>}</section></div>;
}
