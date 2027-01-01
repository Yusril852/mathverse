/* global self, caches, fetch, URL */
const version = "mathverse-shell-nexus-1";
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      const html = await fetch("/", { cache: "reload" });
      if (!html.ok) throw Error("offline");
      const files = Array.from(
        (await html.clone().text()).matchAll(/(?:src|href)="(\/assets\/[\w.-]+\.(?:js|css))"/g),
        (m) => m[1],
      );
      await cache.addAll([
        ...files,
        "/manifest.webmanifest",
        "/icons/icon.svg",
        "/icons/favicon-32.png",
        "/icons/icon-192.png",
        "/icons/icon-512.png",
        "/icons/apple-touch-icon.png",
        "/icons/maskable-512.png",
      ]);
      await cache.put("/", html);
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("mathverse-shell-") && k !== version)
            .map((k) => caches.delete(k)),
        ),
      ),
  ),
);
self.addEventListener("fetch", (event) => {
  const r = event.request,
    u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== self.location.origin || r.headers.has("Authorization"))
    return;
  if (r.mode === "navigate" && !/^\/(api|__)/.test(u.pathname))
    event.respondWith(fetch(r).catch(() => caches.match("/")));
  else if (
    u.pathname.startsWith("/icons/") ||
    u.pathname === "/manifest.webmanifest" ||
    /^\/assets\/[\w.-]+\.(js|css)$/.test(u.pathname)
  )
    event.respondWith(
      caches.match(r, { ignoreVary: true, cacheName: version }).then((c) => c || fetch(r)),
    );
});
