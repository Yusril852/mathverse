import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { expect, it } from "vitest";
import { crystalsQuest, storyMissions } from "../../src/game/story/chapters";

const ids = storyMissions.flatMap(({ questions }) => questions.map(({ id }) => id));
it.each(["firestore.rules", "pilot/firestore.rules"])(
  "%s menjaga urutan dan akses pemulihan Nexus",
  async (rules) => {
    const env = await initializeTestEnvironment({
      projectId: "demo-mathverse-payments",
      firestore: { rules: readFileSync(rules, "utf8") },
    });
    try {
      await env.clearFirestore();
      const owner = env
        .authenticatedContext("nexus-owner", { firebase: { sign_in_provider: "google.com" } })
        .firestore();
      const other = env
        .authenticatedContext("nexus-other", { firebase: { sign_in_provider: "google.com" } })
        .firestore();
      const ref = doc(owner, "nexusStories/nexus-owner");
      const actor = doc(other, "nexusStories/nexus-owner");
      const step = (stage: number, answers: number[]) => ({
        stage,
        answers,
        updatedAt: serverTimestamp(),
      });
      const seed = async (mastered: string[]) =>
        env.withSecurityRulesDisabled(async (context) => {
          const db = context.firestore();
          await setDoc(doc(db, "users/nexus-owner"), {
            role: "student",
            isActive: true,
            onboardingCompleted: true,
          });
          await setDoc(doc(db, "progressSummaries/nexus-owner"), {
            mastered,
            quests: { completed: { [crystalsQuest]: 1 } },
          });
        });
      await seed(ids.slice(0, -1));
      await assertFails(setDoc(ref, step(1, [8])));
      await seed(ids);
      await assertFails(setDoc(actor, step(1, [8])));
      await assertFails(setDoc(ref, step(1, [7])));
      await assertFails(setDoc(ref, step(2, [16, 20])));
      await assertSucceeds(setDoc(ref, step(1, [8])));
      await assertFails(getDoc(actor));
      await assertFails(setDoc(ref, step(3, [10, 6, 4, 1])));
      await assertSucceeds(setDoc(ref, step(2, [16, 20])));
      await assertFails(setDoc(ref, step(3, [10, 6, 4, 0])));
      await assertSucceeds(setDoc(ref, step(3, [10, 6, 4, 1])));
      await assertFails(setDoc(ref, step(3, [10, 6, 4, 1])));
      expect((await getDoc(ref)).get("stage")).toBe(3);
    } finally {
      await env.cleanup();
    }
  },
);
