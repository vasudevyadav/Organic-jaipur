import Script from "next/script";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppSticky from "@/components/WhatsAppSticky";
import SubpageFaqSection from "@/components/SubpageFaqSection";
import RouteScrollReset from "@/components/RouteScrollReset";
import BusinessLocationSection from "@/components/BusinessLocationSection";
import TrafficTracker from "@/components/TrafficTracker";
import NewYearOrderModal from "@/components/ChristmasOrderModal";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Script id="microsoft-clarity" strategy="afterInteractive">
        {`
          (function(c,l,a,r,i,t,y){
            c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
            t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
            y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window, document, "clarity", "script", "zq824uk5z7");
        `}
      </Script>
      <TrafficTracker />
      <RouteScrollReset />
      <Navbar />
      {children}
      <SubpageFaqSection />
      <BusinessLocationSection />
      <Footer />
      <NewYearOrderModal />
      <WhatsAppSticky />
    </>
  );
}
