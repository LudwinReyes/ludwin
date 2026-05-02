import HeroSection from '@/components/HeroSection';
import Navbar from '@/components/Navbar';
import ExperienceBento from '@/components/ExperienceBento';
import ProjectShowcase from '@/components/ProjectShowcase';
import TechStackVisualizer from '@/components/TechStackVisualizer';
import ContactTerminal from '@/components/ContactTerminal';
import Footer from '@/components/Footer';
import IntroPreloader from '@/components/IntroPreloader';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0A0A0C]">
      <IntroPreloader />
      <Navbar />
      <HeroSection />
      <ExperienceBento />
      <ProjectShowcase />
      <TechStackVisualizer />
      <ContactTerminal />
      <Footer />
    </main>
  );
}
