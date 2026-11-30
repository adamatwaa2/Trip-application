import type { UpcomingWorld } from "@/content/upcoming-worlds";
import { findDesertJourney } from "@/content/desert-journeys";
import { DesertJourneyPage } from "./DesertJourneyPage";

/** Keep existing theme links on the same reviewed real-photography journey. */
export function DuneExperience({ world }: { world: UpcomingWorld }) {
  void world;
  return <DesertJourneyPage journey={findDesertJourney("dune-siwa")!} />;
}
