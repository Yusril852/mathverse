import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { storyCores } from "./chapters";
import { nexusStoryRef } from "@/services/nexusStory";

export function useNexusStage(uid: string | undefined) {
  const [saved, setSaved] = useState<{ uid: string; stage: number }>();
  const [unavailable, setUnavailable] = useState<string>();
  useEffect(() => {
    if (!uid) return;
    return onSnapshot(
      nexusStoryRef(uid),
      { includeMetadataChanges: true },
      (snap) => {
        if (!snap.metadata.hasPendingWrites) {
          setSaved({ uid, stage: snap.get("stage") ?? 0 });
          setUnavailable(undefined);
        }
      },
      () => setUnavailable(uid),
    );
  }, [uid]);
  return {
    stage: saved?.uid === uid ? (saved?.stage ?? 0) : 0,
    error: !!uid && unavailable === uid,
  };
}

export function useNexusStory(uid: string | undefined) {
  const [summary, setSummary] = useState<{ uid: string; ids: string[] }>();
  const [unavailable, setUnavailable] = useState<string>();
  const stage = useNexusStage(uid);
  useEffect(() => {
    if (!uid) return;
    return onSnapshot(
      doc(requireFirebase().db, "progressSummaries", uid),
      { includeMetadataChanges: true },
      (snap) => {
        if (!snap.metadata.hasPendingWrites) {
          setSummary({ uid, ids: snap.get("mastered") ?? [] });
          setUnavailable(undefined);
        }
      },
      () => setUnavailable(uid),
    );
  }, [uid]);
  const ids = new Set(summary?.uid === uid ? summary?.ids : []);
  return {
    ids,
    cores: storyCores(ids),
    stage: stage.stage,
    error: stage.error || (!!uid && unavailable === uid),
  };
}
