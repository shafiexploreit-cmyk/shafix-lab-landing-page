import { useEffect, useRef } from "react";
import HeroSection from "@/components/HeroSection";
import PhilosophySection from "@/components/PhilosophySection";
import ServicesSection from "@/components/ServicesSection";
import LabSection from "@/components/LabSection";
import TechMarquee from "@/components/TechMarquee";
import Footer from "@/components/Footer";
import ThreeBackground from "@/components/ThreeBackground";

const Index = () => {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const contentHeight = contentRef.current?.offsetHeight || 0;
      if (contentHeight > 0) {
        const scrollY = window.scrollY;
        // If we've scrolled past the first set of content
        // We use a small buffer to ensure we don't jump too early or too late,
        // but exact match is usually best for seamlessness.
        // If we are EXACTLY at contentHeight, we are at the top of the duplicate.
        // Which is visually identical to the top of the original (0).
        if (scrollY >= contentHeight) {
          // Reset scroll to the top seamlessly
          // We subtract contentHeight to keep the relative position within the loop
          window.scrollTo(0, scrollY - contentHeight);
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const renderContent = () => (
    <>
      <HeroSection />
      <PhilosophySection />
      <ServicesSection />
      <LabSection />
      <TechMarquee />
      <Footer />
    </>
  );

  return (
    <div className="relative min-h-screen w-full">
      {/* Background */}
      <ThreeBackground />

      {/* Main Content Wrapper */}
      <div className="relative z-10">
          {/* Original Content */}
          <div ref={contentRef}>
            {renderContent()}
          </div>

          {/* Duplicate Content for Loop */}
          <div aria-hidden="true" className="opacity-100">
            {renderContent()}
          </div>
      </div>
    </div>
  );
};

export default Index;
