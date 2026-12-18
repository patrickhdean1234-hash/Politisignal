// The old PolitiSignal site has moved to https://politisignal.com.
// Every request here is sent there. /sw.js is answered with a worker that
// clears the old offline cache and removes itself, so returning visitors
// whose browsers kept the old site also end up on politisignal.com.
const KILL_SW = `
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) await caches.delete(key);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: "window" })) {
      client.navigate("https://politisignal.com/");
    }
  })());
});
`;

export const onRequest = ({ request }) => {
  const url = new URL(request.url);
  if (url.pathname === "/sw.js") {
    return new Response(KILL_SW, {
      headers: { "Content-Type": "application/javascript", "Cache-Control": "no-store" },
    });
  }
  return Response.redirect("https://politisignal.com/", 301);
};
