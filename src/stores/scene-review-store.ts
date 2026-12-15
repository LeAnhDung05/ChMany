import { create } from "zustand";
import { z } from "zod";
import { sceneFor, sceneReviewDate, type SpeakingScene } from "@/lib/learning/scenes";
import type { LanguageCode } from "@/types";

const schema = z.array(z.object({
  id: z.string(), due: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), reviews: z.number().int().nonnegative(),
}));
type Review = z.infer<typeof schema>[number];
function read(key: string) {
  try {
    return schema.parse(JSON.parse(localStorage.getItem(key) ?? "[]"));
  } catch { return []; }
}
const keyFor = (user: string, language: LanguageCode) => ["speaking.v1", user, language].join(":");
interface Schedule {
  byKey: Record<string, Review[]>;
  load: (user: string, language: LanguageCode) => void;
  practice: (user: string, scene: SpeakingScene, recalled: boolean) => boolean;
}
export const useSceneReviewStore = create<Schedule>((set) => ({
  byKey: {},
  load(user, language) {
    const key = keyFor(user, language);
    set(s => ({ byKey: { ...s.byKey, [key]: read(key) } }));
  },
  practice(user, scene, recalled) {
    const key = keyFor(user, scene.language);
    const entries = read(key);
    const previous = entries.find(e => e.id === scene.id);
    if (previous && previous.due > sceneReviewDate(-1)) return true;
    const reviews = previous && recalled ? previous.reviews + 1 : 0;
    const updated = [...entries.filter(e => e.id !== scene.id), { id: scene.id, reviews, due: sceneReviewDate(reviews) }];
    try { localStorage.setItem(key, JSON.stringify(updated)); } catch { return false; }
    set(s => ({ byKey: { ...s.byKey, [key]: updated } }));
    return true;
  },
}));

export function dueScene(state: Schedule, user: string, language: LanguageCode) {
  const today = sceneReviewDate(-1);
  return state.byKey[keyFor(user, language)]?.find(r => r.due <= today && sceneFor(language, r.id))?.id;
}
