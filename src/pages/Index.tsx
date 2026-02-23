import HeroSection from "@/components/HeroSection";
import PhilosophySection from "@/components/PhilosophySection";
import ServicesSection from "@/components/ServicesSection";
import LabSection from "@/components/LabSection";
import TechMarquee from "@/components/TechMarquee";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <HeroSection />
      <PhilosophySection />
      <ServicesSection />
      <LabSection />
      <TechMarquee />
      <Footer />
    </div>
  );
};

export default Index;
