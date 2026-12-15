import { createClient } from "npm:@supabase/supabase-js@2";

// Deploy this function with verify_jwt=true; the handler also resolves the user from the bearer token.

const allowedOrigins = new Set(["https://laraangeles427-debug.github.io"]);
const optionsByPrompt: Record<string, string[]> = {
  "cashflow-priority": ["cash-flow", "sales", "inventory", "profit"],
  "finance-habit": ["record-expenses", "save-leftover", "plan-purchases", "ignore-balance"],
};

function response(body: unknown, status: number, origin: string) {
  const headers = new Headers({
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  });
  if (allowedOrigins.has(origin)) headers.set("Access-Control-Allow-Origin", origin);
  return new Response(JSON.stringify(body), { status, headers });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin") || "";
  if (req.method === "OPTIONS") return response({ ok: true }, 200, origin);
  if (req.method !== "POST") return response({ error: "Método no permitido." }, 405, origin);
  if (!allowedOrigins.has(origin)) return response({ error: "Origen no autorizado." }, 403, origin);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return response({ error: "Servicio comunitario no configurado." }, 503, origin);

  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return response({ error: "Inicia sesión para consultar la participación." }, 401, origin);

  const authClient = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  const user = authData?.user;
  if (authError || !user) return response({ error: "La sesión no es válida. Vuelve a iniciar sesión." }, 401, origin);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return response({ error: "Solicitud no válida." }, 400, origin); }
  const requested = Array.isArray(body.prompt_ids) ? body.prompt_ids : [];
  const promptIds = [...new Set(requested.filter((value): value is string => typeof value === "string"))];
  if (!promptIds.length || promptIds.length > 2 || promptIds.some(id => !Object.hasOwn(optionsByPrompt, id))) {
    return response({ error: "Los temas solicitados no son válidos." }, 400, origin);
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: consent, error: consentError } = await admin.from("nexora_privacy_consents")
    .select("policy_version").eq("user_id", user.id).eq("policy_version", "2026-12-05-v3").maybeSingle();
  if (consentError) return response({ error: "No se pudo verificar el aviso de privacidad." }, 503, origin);
  if (!consent) return response({ error: "Acepta el aviso de privacidad vigente antes de participar." }, 403, origin);

  const { data: rows, error } = await admin.from("nexora_community_votes")
    .select("prompt_id,choice_key")
    .in("prompt_id", promptIds);
  if (error) return response({ error: "No se pudieron consultar los resultados comunitarios." }, 500, origin);

  const results: Array<{ prompt_id: string; choice_key: string; vote_count: number; total_votes: number }> = [];
  for (const promptId of promptIds) {
    const promptRows = (rows || []).filter(row => row.prompt_id === promptId);
    const totalVotes = promptRows.length;
    if (totalVotes < 3) continue;
    for (const choiceKey of optionsByPrompt[promptId]) {
      results.push({
        prompt_id: promptId,
        choice_key: choiceKey,
        vote_count: promptRows.filter(row => row.choice_key === choiceKey).length,
        total_votes: totalVotes,
      });
    }
  }

  return response({ results }, 200, origin);
});
