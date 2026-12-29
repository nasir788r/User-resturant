import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Clock3, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import api from '../../services/api';
import { useWebsiteContent } from '../../context/WebsiteContentContext';
import { safeWebsiteUrl, whatsappUrl } from '../../utils/safeWebsiteUrl';

const initialForm = { name: '', email: '', subject: '', message: '' };

export default function Contact() {
  const { contact } = useWebsiteContent();
  const submissionLock = useRef(false);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const update = (event) => {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
    setError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    if (submissionLock.current) return;
    submissionLock.current = true;
    setLoading(true);
    setError('');
    try {
      const response = await api.post('/contact', {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      if (!response.data?.success || !response.data?.message?.id) {
        throw new Error('Your message was not saved. Please try again.');
      }
      setSaved(true);
    } catch (requestError) {
      setError(requestError.message || 'We could not save your message. Please try again.');
    } finally {
      submissionLock.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="overflow-x-clip">
      <section className="relative flex min-h-[54vh] items-center bg-[#171717] pt-20">
        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1900&h=1100&fit=crop"
          alt="The warmly lit interior of a restaurant"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#171717]/90 via-[#171717]/65 to-[#171717]/20" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <p className="mb-3 font-semibold uppercase tracking-[0.18em] text-[#F97316]">We’re here to help</p>
          <h1 className="max-w-3xl text-4xl font-bold text-white sm:text-6xl">Let’s start a conversation.</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/80">
            Share a question, a note, or feedback with the ZaykaOS team.
          </p>
        </motion.div>
      </section>

      <section className="bg-[#FAF7F2] py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div className="space-y-5">
            <div>
              <p className="font-semibold uppercase tracking-[0.16em] text-[#F97316]">Contact details</p>
              <h2 className="mt-2 text-3xl font-bold text-[#171717]">How can we help?</h2>
              <p className="mt-3 leading-relaxed text-[#78716C]">Send your message and it will be saved to the restaurant database for the team to review.</p>
            </div>
            <div className="rounded-2xl border border-[#171717]/5 bg-white p-5">
              <div className="flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#F97316]" />
                <div>
                  <h3 className="font-semibold text-[#171717]">Restaurant address</h3>
                  {contact?.address && <p className="mt-1 text-sm leading-relaxed text-[#78716C]">{contact.address}</p>}
                  {safeWebsiteUrl(contact?.googleMapsUrl) && <a href={safeWebsiteUrl(contact.googleMapsUrl)} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-[#F97316]">Open in Google Maps</a>}
                  {!contact?.address && !safeWebsiteUrl(contact?.googleMapsUrl) && <p className="mt-1 text-sm leading-relaxed text-[#78716C]">Address details will appear once configured.</p>}
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-[#171717]/5 bg-white p-5">
              <div className="flex gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#F97316]" />
                <div>
                  <h3 className="font-semibold text-[#171717]">Phone and email</h3>
                  <div className="mt-1 space-y-1 text-sm leading-relaxed text-[#78716C]">{contact?.phone && <a className="block hover:text-[#F97316]" href={`tel:${contact.phone}`}>{contact.phone}</a>}{contact?.whatsapp && <a className="block hover:text-[#F97316]" href={whatsappUrl(contact.whatsapp)} target="_blank" rel="noreferrer">WhatsApp: {contact.whatsapp}</a>}{contact?.email && <a className="block hover:text-[#F97316]" href={`mailto:${contact.email}`}>{contact.email}</a>}{!contact?.phone && !contact?.whatsapp && !contact?.email && <p>Public phone and email details will appear once configured.</p>}</div>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-[#171717]/5 bg-white p-5">
              <div className="flex gap-3">
                <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-[#F97316]" />
                <div>
                  <h3 className="font-semibold text-[#171717]">Opening hours</h3>
                  {contact?.openingTime && contact?.closingTime ? <p className="mt-1 text-sm leading-relaxed text-[#78716C]">{contact.workingDays?.join(', ') || 'Working days'}<br />{contact.openingTime} – {contact.closingTime}</p> : <p className="mt-1 text-sm leading-relaxed text-[#78716C]">Hours will appear once configured.</p>}
                </div>
              </div>
            </div>
            <div className="rounded-2xl bg-[#171717] p-5 text-white">
              <div className="flex gap-3">
                <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#F97316]" />
                <p className="text-sm leading-relaxed text-white/75">Messages are stored for review. The site does not send an email reply or provide immediate support at this time.</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-5 shadow-lg sm:p-8">
            {saved ? (
              <div className="py-8 text-center" role="status" aria-live="polite">
                <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
                <h2 className="mt-5 text-2xl font-bold text-[#171717]">Message saved</h2>
                <p className="mx-auto mt-3 max-w-md leading-relaxed text-[#78716C]">
                  Your message is saved in the restaurant database. Email notifications and replies are not configured, so please note the team may not receive an alert.
                </p>
                <button
                  type="button"
                  onClick={() => { setSaved(false); setForm(initialForm); }}
                  className="mt-6 rounded-full border border-[#171717]/15 px-5 py-2.5 font-semibold text-[#171717] transition-colors hover:bg-[#FAF7F2]"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <>
                <p className="font-semibold uppercase tracking-[0.16em] text-[#F97316]">Send a message</p>
                <h2 className="mt-2 text-2xl font-bold text-[#171717] sm:text-3xl">We’d love to hear from you</h2>
                <form onSubmit={submit} className="mt-7 space-y-5">
                  <label className="block text-sm font-medium text-[#171717]">
                    Full name <span className="text-[#F97316]">*</span>
                    <input name="name" value={form.name} onChange={update} required minLength="2" maxLength="100" autoComplete="name" className="mt-1.5 w-full rounded-xl border border-[#171717]/10 bg-white px-4 py-3 text-[#171717] outline-none transition focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20" placeholder="Your name" />
                  </label>
                  <label className="block text-sm font-medium text-[#171717]">
                    Email address <span className="text-[#F97316]">*</span>
                    <input name="email" type="email" value={form.email} onChange={update} required maxLength="254" autoComplete="email" className="mt-1.5 w-full rounded-xl border border-[#171717]/10 bg-white px-4 py-3 text-[#171717] outline-none transition focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20" placeholder="you@example.com" />
                  </label>
                  <label className="block text-sm font-medium text-[#171717]">
                    Subject <span className="text-[#F97316]">*</span>
                    <input name="subject" value={form.subject} onChange={update} required minLength="3" maxLength="150" className="mt-1.5 w-full rounded-xl border border-[#171717]/10 bg-white px-4 py-3 text-[#171717] outline-none transition focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20" placeholder="What would you like to discuss?" />
                  </label>
                  <label className="block text-sm font-medium text-[#171717]">
                    Message <span className="text-[#F97316]">*</span>
                    <textarea name="message" value={form.message} onChange={update} required minLength="10" maxLength="5000" rows="6" className="mt-1.5 w-full resize-y rounded-xl border border-[#171717]/10 bg-white px-4 py-3 text-[#171717] outline-none transition focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20" placeholder="Write your message here…" />
                  </label>
                  {error && (
                    <p className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}
                    </p>
                  )}
                  <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F97316] px-6 py-3.5 font-semibold text-white transition-colors hover:bg-[#EA6C0A] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
                    {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
                    {loading ? 'Saving message…' : 'Send message'}
                    {!loading && <Send className="h-4 w-4" />}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
