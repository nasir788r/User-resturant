import Hero from './sections/Hero/index.jsx';
import Story from './sections/Story/index.jsx';
import Values from './sections/Values/index.jsx';
import Kitchen from './sections/Kitchen/index.jsx';
import Gallery from './sections/Gallery/index.jsx';
import Invitation from './sections/Invitation/index.jsx';

export default function About() {
  return (
    <div className="overflow-x-clip">
      <Hero />
      <Story />
      <Values />
      <Kitchen />
      <Gallery />
      <Invitation />
    </div>
  );
}
