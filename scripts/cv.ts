import { writeFileSync } from "node:fs";
import { loadCv } from "./cv-data.ts";

writeFileSync("data/cv.merged.json", JSON.stringify(loadCv({ local: true })));
