import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: cors });

function maskName(value: string): string {
  const parts = String(value || "Estudiante NEXORA").trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return parts[0].slice(0, 1) + "•••••";
  return parts[0] + " " + parts[parts.length - 1].slice(0, 1).toUpperCase() + ".";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método no permitido." }, 405);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Solicitud no válida." }, 400); }
  const code = String(body.code || "").trim().toUpperCase();
  if (!/^NX-[0-9A-F]{32}$/.test(code)) return json({ valid: false, error: "Código de verificación no válido." }, 400);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json({ error: "Servicio de verificación temporalmente no disponible." }, 503);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await admin.from("nexora_certificates")
    .select("certificate_code,certificate_type,area,level,score,holder_name,issued_at,revoked_at")
    .eq("certificate_code", code).maybeSingle();
  if (error) return json({ error: "No se pudo consultar el registro de verificación." }, 500);
  if (!data) return json({ valid: false, error: "No se encontró una constancia con ese código." }, 404);

  const valid = !data.revoked_at;
  return json({
    valid,
    status: valid ? "valid" : "revoked",
    certificate: {
      code: data.certificate_code,
      type: data.certificate_type,
      area: data.area,
      level: data.level,
      score: data.score,
      holder: maskName(data.holder_name),
      issued_at: data.issued_at,
      issuer: "NEXORA",
      notice: "Constancia educativa de un prototipo. No equivale a título oficial, certificación profesional ni acreditación estatal."
    }
  });
});
