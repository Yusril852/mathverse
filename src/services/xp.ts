import { getFunctions, connectFunctionsEmulator, httpsCallable } from "firebase/functions";
import { requireFirebase } from "@/firebase/app";
import { emulatorsEnabled } from "@/config/env";
import type { Command } from "@/learning/progression/verify";
import type { PlayerProgress } from "@/game/quests/types";

let connected = false;
export function xpFunctions() {
  const functions = getFunctions(requireFirebase().app, "asia-southeast2");
  if (emulatorsEnabled && !connected) {
    connectFunctionsEmulator(functions, "127.0.0.1", 5001);
    connected = true;
  }
  return functions;
}
export async function recordProgress(uid: string, command: Command) {
  const functions = xpFunctions();
  const call = httpsCallable<{ uid: string; command: Command }, PlayerProgress>(
    functions,
    "recordProgress",
  );
  return (await call({ uid, command })).data;
}
