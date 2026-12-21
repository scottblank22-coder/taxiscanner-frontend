import { HomeClient } from "@/components/HomeClient";
import { Footer } from "@/components/Footer";
import { ContactModal } from "@/components/ContactModal";
import { PartnerModal } from "@/components/PartnerModal";

export default function Home() {
  return (
    <>
      <HomeClient />
      <Footer />
      <ContactModal />
      <PartnerModal />
    </>
  );
}
