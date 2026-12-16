import type { ServiceId, SituationId } from "./types";

/** Services grouped by the client's starting point. Copy lives in the dictionaries. */
export const situations: SituationId[] = ["idea", "designs", "launch", "website"];

export const servicesBySituation: Record<SituationId, ServiceId[]> = {
  idea: ["mvp", "fullstack"],
  designs: ["frontend", "ui"],
  launch: ["landing", "interactive"],
  website: ["website", "optimization"],
};
