import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppSticky from "@/components/WhatsAppSticky";
import SubpageFaqSection from "@/components/SubpageFaqSection";
import RouteScrollReset from "@/components/RouteScrollReset";
import BusinessLocationSection from "@/components/BusinessLocationSection";
import TrafficTracker from "@/components/TrafficTracker";
import ChristmasOrderModal from "@/components/ChristmasOrderModal";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TrafficTracker />
      <RouteScrollReset />
      <Navbar />
      {children}
      <SubpageFaqSection />
      <BusinessLocationSection />
      <Footer />
      <ChristmasOrderModal />
      <WhatsAppSticky />
    </>
  );
}
