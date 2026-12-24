import { HomeClient } from "@/components/HomeClient";
import { Footer } from "@/components/Footer";
import { ContactModal } from "@/components/ContactModal";
import { PartnerModal } from "@/components/PartnerModal";
import { LearnMoreModal } from "@/components/LearnMoreModal";
import { CareersModal } from "@/components/CareersModal";

export default function Home() {
  return (
    <>
      <HomeClient />
      <Footer />
      <ContactModal />
      <PartnerModal />
      <LearnMoreModal />
      <CareersModal />
    </>
  );
}
