import next from "./.open-next/worker.js";

// Stream the same-origin API directly to Render. In particular, do not buffer
// uploads in Next, follow OAuth redirects, or combine multiple Set-Cookie lines.
const worker = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/v1" || url.pathname.startsWith("/api/v1/")) {
      const target = new URL(env.API_INTERNAL_URL);
      target.pathname = url.pathname;
      target.search = url.search;
      const upstream = new Request(target, request);
      upstream.headers.delete("host");
      upstream.headers.delete("x-forwarded-host");
      upstream.headers.delete("x-vercel-ip-country");
      // Workers can advertise Brotli even when the original client cannot decode it.
      upstream.headers.set(
        "accept-encoding",
        request.cf?.clientAcceptEncoding || "identity",
      );
      let response;
      try {
        response = await fetch(upstream, {
          redirect: "manual",
          cache: "no-store",
        });
      } catch {
        return Response.json(
          { success: false, message: "The API is temporarily unavailable." },
          { status: 502, headers: { "Cache-Control": "private, no-store" } },
        );
      }
      const result = new Response(response.body, response);
      result.headers.set("Cache-Control", "private, no-store");
      return result;
    }

    // Use Cloudflare's trusted country signal for regional pricing.
    const page = new Request(request);
    page.headers.delete("x-vercel-ip-country");
    page.headers.delete("x-country-code");
    if (request.cf?.country)
      page.headers.set("cf-ipcountry", request.cf.country);
    return next.fetch(page, env, ctx);
  },
};

export default worker;
