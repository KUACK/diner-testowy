function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      if (request.method !== "GET") {
        return new Response(null, {
          status: 405,
          headers: {
            Allow: "GET",
            "Cache-Control": "no-store",
          },
        });
      }

      try {
        const result = await env.DB.prepare("SELECT 1 AS connected").first();

        if (result?.connected !== 1) {
          throw new Error("Unexpected database response");
        }

        return json({
          ok: true,
          database: "connected",
        });
      } catch (error) {
        console.error("D1 health check failed:", error);

        return json(
          {
            ok: false,
            error: "Nie udało się połączyć z bazą danych.",
          },
          503,
        );
      }
    }

    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      return json(
        {
          error: "Nie znaleziono takiego endpointu.",
        },
        404,
      );
    }

    return env.ASSETS.fetch(request);
  },
};
