import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { storyCores } from "./chapters";
import { nexusStoryRef } from "@/services/nexusStory";

export function useNexusStory(uid: string | undefined) {
  const [summary, setSummary] = useState<{ uid: string; ids: string[] }>();
  const [saved, setSaved] = useState<{ uid: string; stage: number }>();
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!uid) return;
    const fail = () => setError(true);
    const main = onSnapshot(
      doc(requireFirebase().db, "progressSummaries", uid),
      (snap) => {
        if (!snap.metadata.hasPendingWrites) setSummary({ uid, ids: snap.get("mastered") ?? [] });
      },
      fail,
    );
    const story = onSnapshot(
      nexusStoryRef(uid),
      (snap) => {
        if (!snap.metadata.hasPendingWrites) setSaved({ uid, stage: snap.get("stage") ?? 0 });
      },
      fail,
    );
    return () => {
      main();
      story();
    };
  }, [uid]);
  const ids = new Set(summary?.uid === uid ? summary?.ids : []);
  return {
    ids,
    cores: storyCores(ids),
    stage: saved?.uid === uid ? (saved?.stage ?? 0) : 0,
    error,
  };
}
