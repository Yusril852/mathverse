/** Preferensi tampilan avatar berlaku untuk akun ini di perangkat ini. */
export function avatarStyle(uid: string | undefined): "male" | "female" {
  if (!uid) return "male";
  try {
    return localStorage.getItem("mathverse.avatar.style." + uid) === "female" ? "female" : "male";
  } catch {
    return "male";
  }
}

export function saveAvatarStyle(uid: string, style: "male" | "female") {
  try {
    localStorage.setItem("mathverse.avatar.style." + uid, style);
  } catch {
    // Tampilan tetap berlaku selama Hub terbuka.
  }
}
