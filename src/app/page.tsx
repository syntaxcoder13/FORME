import { StoryStage } from "@/components/storytelling/StoryStage";
import { ArtistsSection } from "@/components/artists/ArtistsSection";
import { StudioSection } from "@/components/studio/StudioSection";
import { MembershipSection } from "@/components/membership/MembershipSection";
import { BookingSection } from "@/components/booking/BookingSection";
import { FooterSection } from "@/components/footer/FooterSection";

export default function Home() {
  return (
    <main>
      <StoryStage />
      <div className="ritual-tail" aria-hidden="true" />
      <ArtistsSection />
      <StudioSection />
      <MembershipSection />
      <BookingSection />
      <FooterSection />
    </main>
  );
}
