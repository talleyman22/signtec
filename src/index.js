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
    const assetResponse = await env.ASSETS.fetch(request);
    const path = url.pathname;

    // Asset hosting redirects /page.html to /page. The sitemap and canonical
    // tags use the .html address, so serve that page and point the short path back.
    if (path.endsWith(".html") && path !== "/index.html") {
      const location = assetResponse.headers.get("Location");
      const redirected = assetResponse.status === 301 || assetResponse.status === 302 || assetResponse.status === 307 || assetResponse.status === 308;
      if (location && redirected) {
        const next = new URL(location, url);
        if (`${next.pathname}.html` === path || `${next.pathname}/index.html` === path) {
          return env.ASSETS.fetch(new Request(next, request));
        }
      }
    }

    const type = assetResponse.headers.get("content-type") || "";
    if (assetResponse.ok && type.includes("text/html") && path !== "/" && !path.endsWith(".html") && !path.includes(".")) {
      const canonical = new URL(request.url);
      canonical.pathname = `${path.replace(/\/$/, "")}.html`;
      return Response.redirect(canonical.toString(), 301);
    }

    return assetResponse;
  },
};
