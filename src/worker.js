import { createRemoteJWKSet, jwtVerify } from "jose";

const keySets = new Map();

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

async function verifyAccess(request, env) {
  if (!env.TEAM_DOMAIN || !env.POLICY_AUD) {
    throw new Error("Missing Access configuration");
  }

  const token = request.headers.get("Cf-Access-Jwt-Assertion");

  if (!token) {
    throw new Error("Missing Access token");
  }

  const issuer = env.TEAM_DOMAIN.replace(/\/+$/, "");

  let keys = keySets.get(issuer);

  if (!keys) {
    keys = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    keySets.set(issuer, keys);
  }

  const { payload } = await jwtVerify(token, keys, {
    issuer,
    audience: env.POLICY_AUD,
  });

  if (typeof payload.email !== "string" || !payload.email) {
    throw new Error("Missing user email");
  }

  return payload;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isApi = url.pathname === "/api" || url.pathname.startsWith("/api/");

    if (!isApi) {
      return env.ASSETS.fetch(request);
    }

    let identity;

    try {
      identity = await verifyAccess(request, env);
    } catch (error) {
      console.error(
        JSON.stringify({
          message: "Access verification failed",
          errorName: error?.name ?? null,
          errorMessage: error?.message ?? String(error),
          errorCode: error?.code ?? null,
          claim: error?.claim ?? null,
          reason: error?.reason ?? null,
          hasAccessToken: Boolean(
            request.headers.get("Cf-Access-Jwt-Assertion"),
          ),
          hasTeamDomain: Boolean(env.TEAM_DOMAIN),
          hasPolicyAud: Boolean(env.POLICY_AUD),
          path: url.pathname,
        }),
      );

      return json(
        { error: "Brak dostępu. Zaloguj się przez Cloudflare Access." },
        403,
      );
    }
    g;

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
      if (url.pathname === "/api/health") {
        const result = await env.DB.prepare("SELECT 1 AS connected").first();

        return json({
          ok: result?.connected === 1,
          database: "connected",
        });
      }

      if (url.pathname === "/api/admin/me") {
        return json({
          email: identity.email,
        });
      }

      if (url.pathname === "/api/admin/products") {
        const result = await env.DB.prepare(
          `
          SELECT
            id,
            name,
            description,
            price_grosz,
            unit,
            min_quantity,
            available,
            archived
          FROM products
          ORDER BY name
        `,
        ).all();

        return json({
          products: result.results,
        });
      }

      return json({ error: "Nie znaleziono takiego endpointu." }, 404);
    } catch (error) {
      console.error("API error:", error);

      return json(
        { error: "Nie udało się wykonać operacji w bazie danych." },
        500,
      );
    }
  },
};
