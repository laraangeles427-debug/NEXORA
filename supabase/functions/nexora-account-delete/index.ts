import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://laraangeles427-debug.github.io",
  "https://somosnexora.ec",
  "https://www.somosnexora.ec",
]);
const json = (body: unknown, status = 200, origin = "") => {
  const headers = new Headers({
    "Content-Type": "application/json",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  });
  if (allowedOrigins.has(origin)) headers.set("Access-Control-Allow-Origin", origin);
  return new Response(JSON.stringify(body), { status, headers });
};

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin") || "";
  if (req.method === "OPTIONS") {
    const headers = new Headers({
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
    });
    if (allowedOrigins.has(origin)) headers.set("Access-Control-Allow-Origin", origin);
    return new Response("ok", { headers });
  }
  if (req.method !== "POST") return json({ error: "Método no permitido." }, 405, origin);
  if (origin && !allowedOrigins.has(origin)) return json({ error: "Origen no autorizado." }, 403, origin);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return json({ error: "Servicio de cuenta no configurado." }, 500, origin);

  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return json({ error: "Inicia sesión para eliminar tu cuenta." }, 401, origin);

  const authClient = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  const user = authData?.user;
  if (authError || !user) return json({ error: "La sesión no es válida. Vuelve a iniciar sesión." }, 401, origin);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  // Primero intenta la eliminación de Auth. Si existen relaciones sin cascada,
  // elimina exclusivamente las filas del usuario autenticado y vuelve a intentarlo.
  let deletion = await admin.auth.admin.deleteUser(user.id);
  if (deletion.error) {
    const tables = ["nexora_assessment_sessions", "nexora_assessment_attempts", "nexora_leaderboard", "nexora_user_state", "nexora_privacy_consents"];
    for (const table of tables) {
      const { error } = await admin.from(table).delete().eq("user_id", user.id);
      if (error) {
        console.error("NEXORA account cleanup:", table, error.message);
        return json({ error: "No se pudo completar la eliminación de los datos asociados. Contacta al equipo NEXORA." }, 500, origin);
      }
    }
    deletion = await admin.auth.admin.deleteUser(user.id);
  }

  if (deletion.error) {
    console.error("NEXORA auth deletion:", deletion.error.message);
    return json({ error: "No se pudo eliminar la cuenta de autenticación. Contacta al equipo NEXORA para completar la solicitud." }, 500, origin);
  }

  return json({ success: true, message: "La cuenta y sus datos personales asociados fueron eliminados." }, 200, origin);
});
