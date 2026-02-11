import Hero from "@/features/invitation/components/hero";
import { Events } from "@/features/events";
import { Location } from "@/features/location";
import { Wishes } from "@/features/wishes";
import { Gifts } from "@/features/gifts";
import Gallery from "@/features/events/components/gallery";

// Main Invitation Content
export default function MainContent() {
  return (
    <>
      <Hero />
      <Events />
      <Gallery />
      <Location />
      <Gifts />
      <Wishes />
    </>
  );
}
