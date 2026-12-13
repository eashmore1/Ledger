// Timeline data for the island ad (built by ads/ledger-island/build.py).
import A from "../../public/ledger-island/ledger-island-A.words.json";
import MA from "../../public/ledger-island/mouth-A.json";
import { buildTimeline, Raw, Timeline } from "../ledger3d/data";

export const islandTimeline = (): Timeline => ({ ...buildTimeline(A as Raw, "A"), mouth: MA as Timeline["mouth"] });
