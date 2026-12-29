import { Link } from 'react-router-dom';

export default function Invitation() {
  return (
      <section className="bg-[#171717] py-16 text-center sm:py-20">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">There’s a place for you at our table.</h2>
          <p className="mx-auto mt-4 max-w-xl text-white/70">Find a new favorite on the menu or send us a request for a dining date.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/menu" className="rounded-full bg-[#F97316] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#EA6C0A]">Explore the menu</Link>
            <Link to="/private-dining" className="rounded-full border border-white/30 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/10">Request a table</Link>
          </div>
        </div>
      </section>
  );
}
