export type SceneId =
  | "loading"
  | "crowd"
  | "eye"
  | "neurons"
  | "heart"
  | "earth"
  | "solar"
  | "galaxy"
  | "memories"
  | "timeline"
  | "letters"
  | "reasons"
  | "nightsky"
  | "ending";

export const SCENE_ORDER: SceneId[] = [
  "loading",
  "crowd",
  "eye",
  "neurons",
  "heart",
  "earth",
  "solar",
  "galaxy",
  "memories",
  "timeline",
  "letters",
  "reasons",
  "nightsky",
  "ending",
];

export type TransitionKind = "fade" | "glitch" | "zoom" | "morph" | "blur";
