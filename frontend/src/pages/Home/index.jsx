import Hero from './sections/Hero';
import StorySection from './sections/StorySection';
import SignatureSection from './sections/SignatureSection';
import MenuDiscovery from './sections/MenuDiscovery';
import { AtmosphereSection, ReservationBanner, WaysSection } from './sections/ExperienceSections';

export default function Home() {
  return <main className="overflow-x-clip bg-[#060c20] text-[#F5F2E9]">
    <Hero />
    <div id="our-story"><StorySection /></div>
    <SignatureSection />
    <div aria-hidden="true" className="h-5 bg-[#DFC48C]" />
    <MenuDiscovery />
    <ReservationBanner />
    <AtmosphereSection />
    <WaysSection />
  </main>;
}
