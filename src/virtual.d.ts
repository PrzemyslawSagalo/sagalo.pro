declare module "virtual:knowledge" {
  import type { KnowledgeDoc } from "../scripts/dev-stack.ts";
  const docs: KnowledgeDoc[];
  export default docs;
}
declare module "virtual:cv" {
  import type { Cv } from "../scripts/cv-data.ts";
  const cv: Cv;
  export default cv;
}
declare module "virtual:tokens.css";
