

export default function ProfileForm({ profile, setProfile, input, onSubmit, saving }) {
  return (
    <form onSubmit={onSubmit} className="mt-8 border-t border-white/10 pt-5">
      <h3 className="font-semibold">Profile settings</h3>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <label className="text-sm">Name<input className={input} value={profile.name} onChange={event => setProfile({ ...profile, name: event.target.value })} required minLength={2} maxLength={100} /></label>
        <label className="text-sm">Phone<input className={input} type="tel" value={profile.phone} onChange={event => setProfile({ ...profile, phone: event.target.value })} maxLength={24} /></label>
      </div>
      <button disabled={saving} className="mt-4 rounded-full bg-[#F97316] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{saving ? 'Saving…' : 'Save profile'}</button>
    </form>
  );
}
