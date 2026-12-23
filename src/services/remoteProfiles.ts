import { getPublicProfile } from "@/services/publicProfile";
import type { RemoteProfile } from "@/game/net/crowd";

type Fetcher = (
  uid: string,
) => Promise<{ publicUsername: string; avatarConfig?: { skin?: string; shirt?: string } } | null>;

const FALLBACK: RemoteProfile = { name: "Pemain" };

/**
 * Cache profil publik pemain lain (hanya publicProfiles: nama samaran dan warna avatar; tidak pernah `users`).
 * Satu uid dibaca paling banyak sekali per sesi walau diminta berkali-kali; gagal baca memakai nama "Pemain".
 */
export function createProfileCache(fetcher: Fetcher) {
  const cache = new Map<string, Promise<RemoteProfile>>();
  return (uid: string): Promise<RemoteProfile> => {
    let p = cache.get(uid);
    if (!p) {
      p = fetcher(uid)
        .then((doc) =>
          doc
            ? {
                name: doc.publicUsername,
                skin: doc.avatarConfig?.skin,
                shirt: doc.avatarConfig?.shirt,
              }
            : FALLBACK,
        )
        .catch(() => FALLBACK);
      cache.set(uid, p);
    }
    return p;
  };
}

export const loadRemoteProfile = createProfileCache(getPublicProfile);
