import { MotionConfig } from "framer-motion";
import Navigation from "@/components/Navigation";
import HeroSection from "@/components/HeroSection";
import PhilosophySection from "@/components/PhilosophySection";
import AIWorkflowSection from "@/components/AIWorkflowSection";
import ServicesSection from "@/components/ServicesSection";
import WhyUsSection from "@/components/WhyUsSection";
import ProcessSection from "@/components/ProcessSection";
import TeamSection from "@/components/TeamSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import LabSection from "@/components/LabSection";
import TechMarquee from "@/components/TechMarquee";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import FloatingCTA from "@/components/FloatingCTA";

const Index = () => {
  return (
    // reducedMotion="user": framer-motion skips transform animations for users who ask for less motion
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-background">
        <Navigation />
        <main>
          <HeroSection />
          <TechMarquee />
          <PhilosophySection />
          <AIWorkflowSection />
          <ServicesSection />
          <WhyUsSection />
          <ProcessSection />
          <TeamSection />
          <TestimonialsSection />
          <LabSection />
          <ContactSection />
        </main>
        <Footer />
        <FloatingCTA />
      </div>
    </MotionConfig>
  );
};

export default Index;
