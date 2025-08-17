import HeroSection from "@/components/hero-section";
import ServicesSection from "@/components/services-section";
import IndustriesSection from "@/components/industries-section";
import ContactSection from "@/components/contact-section";

export default function Home() {
  return (
    <div>
      <HeroSection />
      <ServicesSection />
      <IndustriesSection />
      <ContactSection />
    </div>
  );
}
