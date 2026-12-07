const APEX = "signtecs.net";

function publicScheme(request, url) {
  const forwarded = request.headers.get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0].trim().toLowerCase();
  const visitor = request.headers.get("CF-Visitor");
  if (visitor) {
    try {
      const scheme = JSON.parse(visitor).scheme;
      if (scheme) return String(scheme).toLowerCase();
    } catch (_) {
      /* ignore malformed header */
    }
  }
  return url.protocol.replace(":", "");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    if (host === APEX || host === "www.signtecs.net") {
      const scheme = publicScheme(request, url);
      if (host !== APEX || scheme !== "https") {
        url.protocol = "https:";
        url.hostname = APEX;
        return Response.redirect(url.toString(), 301);
      }
    }
    return env.ASSETS.fetch(request);
  },
};
