import Nav from '@/sections/Nav';
import Hero from '@/sections/Hero';
import Wallets from '@/sections/Wallets';
import Stats from '@/sections/Stats';
import Features from '@/sections/Features';
import HowItWorks from '@/sections/HowItWorks';
import Pricing from '@/sections/Pricing';
import FAQ from '@/sections/FAQ';
import CTA from '@/sections/CTA';
import Footer from '@/sections/Footer';

export default function Landing() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Wallets />
        <Stats />
        <Features />
        <HowItWorks />
        <Pricing />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
