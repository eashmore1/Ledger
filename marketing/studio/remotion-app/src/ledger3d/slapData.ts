// Timeline data for the "slap" ad (built by ads/ledger-slap/build.py).
import A from "../../public/ledger-slap/ledger-slap-A.words.json";
import MA from "../../public/ledger-slap/mouth-A.json";
import { buildTimeline, Raw, Timeline } from "./data";

export const slapTimeline = (): Timeline => ({ ...buildTimeline(A as Raw, "A"), mouth: MA as Timeline["mouth"] });
