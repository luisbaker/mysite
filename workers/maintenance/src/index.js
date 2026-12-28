const PAGE = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Site en maintenance · bakertelekom.fr</title>
<style>
  :root { --bg: #eef1f3; --ink: #15191d; --soft: #4a545e; --rule: #aab4bc; --warn: #a35d00; color-scheme: light dark; }
  @media (prefers-color-scheme: dark) {
    :root { --bg: #121619; --ink: #e6ebee; --soft: #a6b0b8; --rule: #3d4851; --warn: #e3a248; }
  }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; min-height: 100svh; display: grid; align-items: center; padding: 24px;
    background: var(--bg); color: var(--ink); font: 1.125rem/1.6 system-ui, -apple-system, "Segoe UI", sans-serif; }
  main { width: 100%; max-width: 640px; margin: 0 auto; border-top: 4px solid var(--warn); padding-top: 24px; }
  h1 { margin: 0 0 16px; font-size: clamp(2rem, 8vw, 3.5rem); line-height: 1.1; text-wrap: balance; }
  p { margin: 0; color: var(--soft); }
  .host { margin-top: 32px; padding-top: 16px; border-top: 1px solid var(--rule); font: 0.9375rem ui-monospace, Consolas, monospace; }
</style>
</head>
<body>
<main>
  <h1>Page en maintenance</h1>
  <p>Le site est momentanément indisponible. Merci de revenir un peu plus tard.</p>
  <p class="host">bakertelekom.fr</p>
</main>
</body>
</html>`;

export default {
  fetch(request) {
    const url = new URL(request.url);
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (url.protocol === "http:" && !local) {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }

    // 503 : indique une indisponibilité temporaire
    return new Response(request.method === "HEAD" ? null : PAGE, {
      status: 503,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Retry-After": "3600",
        "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  },
};
