import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set(["https://laraangeles427-debug.github.io"]);
const categories = new Set([
  "Educación financiera", "Contabilidad", "Tributación",
  "Emprendimiento", "Tecnología educativa", "Inclusión digital",
]);
const reportReasons = new Set(["spam", "personal_data", "harassment", "inappropriate", "misinformation", "other"]);

function reply(body: unknown, status: number, origin: string) {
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
function cleanText(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
}
function containsContactDetails(value: string) {
  return /(?:https?:\/\/|www\.)/i.test(value)
    || /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(value)
    || /\b(?:whats\s?app|telegram|discord)\b/i.test(value)
    || /(?:\+?\d[\d\s().-]{7,}\d)/.test(value);
}
async function rateLimit(admin: ReturnType<typeof createClient>, table: string, userId: string, minutes: number, max: number, ownerColumn = "user_id") {
  const since = new Date(Date.now() - minutes * 60_000).toISOString();
  const { count, error } = await admin.from(table).select("id", { count: "exact", head: true })
    .eq(ownerColumn, userId).gte("created_at", since);
  if (error) throw error;
  return (count || 0) < max;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin") || "";
  if (req.method === "OPTIONS") return reply({ ok: true }, 200, origin);
  if (req.method !== "POST") return reply({ error: "Método no permitido." }, 405, origin);
  if (!allowedOrigins.has(origin)) return reply({ error: "Origen no autorizado." }, 403, origin);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return reply({ error: "Servicio comunitario no configurado." }, 503, origin);

  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return reply({ error: "Inicia sesión para utilizar NEXORA Conecta." }, 401, origin);

  const authClient = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  const user = authData?.user;
  if (authError || !user) return reply({ error: "La sesión no es válida. Vuelve a iniciar sesión." }, 401, origin);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: consent, error: consentError } = await admin.from("nexora_privacy_consents")
    .select("policy_version,age_authorization_confirmed")
    .eq("user_id", user.id).eq("policy_version", "2026-12-05-v3")
    .eq("age_authorization_confirmed", true).maybeSingle();
  if (consentError) return reply({ error: "No se pudo verificar el aviso de privacidad." }, 503, origin);
  if (!consent) return reply({ error: "Para participar, acepta el aviso de privacidad vigente y confirma la autorización correspondiente." }, 403, origin);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return reply({ error: "Solicitud no válida." }, 400, origin); }
  const action = typeof body.action === "string" ? body.action : "";

  try {
    if (action === "list") {
      const { data: published, error: feedError } = await admin.from("nexora_global_posts")
        .select("id,author_alias,category,title,body,status,created_at")
        .eq("status", "published").order("created_at", { ascending: false }).limit(40);
      if (feedError) throw feedError;
      const { data: pendingMine, error: mineError } = await admin.from("nexora_global_posts")
        .select("id,author_alias,category,title,body,status,created_at")
        .eq("user_id", user.id).eq("status", "pending").order("created_at", { ascending: false }).limit(10);
      if (mineError) throw mineError;
      const posts = [...(pendingMine || []), ...(published || [])];
      const postIds = posts.map(post => post.id);
      let comments: Record<string, unknown>[] = [];
      if (postIds.length) {
        const { data, error } = await admin.from("nexora_global_comments")
          .select("id,post_id,author_alias,body,status,created_at")
          .in("post_id", postIds).or("status.eq.published,and(user_id.eq." + user.id + ",status.eq.pending)")
          .order("created_at", { ascending: true }).limit(250);
        if (error) throw error;
        comments = data || [];
      }
      const { data: ratings, error: ratingError } = await admin.from("nexora_ratings").select("rating");
      if (ratingError) throw ratingError;
      const values = (ratings || []).map(row => Number(row.rating)).filter(value => value >= 1 && value <= 5);
      const ratingSummary = { count: values.length, average: values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length * 10) / 10 : 0 };
      const { data: myRating, error: myRatingError } = await admin.from("nexora_ratings")
        .select("rating,feedback,feedback_status").eq("user_id", user.id).maybeSingle();
      if (myRatingError) throw myRatingError;
      return reply({ posts, comments, ratingSummary, myRating: myRating || null }, 200, origin);
    }

    if (action === "create_post") {
      const category = cleanText(body.category, 50);
      const title = cleanText(body.title, 100);
      const content = cleanText(body.content, 1800);
      if (!categories.has(category) || title.length < 5 || content.length < 20) return reply({ error: "Completa el tema, un título de 5 a 100 caracteres y un aporte de 20 a 1800 caracteres." }, 400, origin);
      if (containsContactDetails(title + " " + content)) return reply({ error: "Por seguridad, no publiques teléfonos, correos, enlaces ni datos de contacto." }, 400, origin);
      if (!(await rateLimit(admin, "nexora_global_posts", user.id, 60, 3))) return reply({ error: "Alcanzaste el límite de publicaciones por hora. Inténtalo más tarde." }, 429, origin);
      const { data, error } = await admin.from("nexora_global_posts")
        .insert({ user_id: user.id, category, title, body: content, status: "pending" })
        .select("id,author_alias,status,created_at").single();
      if (error) throw error;
      return reply({ ok: true, post: data, message: "Tu publicación fue enviada a revisión antes de aparecer en el feed." }, 200, origin);
    }

    if (action === "create_comment") {
      const postId = cleanText(body.post_id, 50);
      const content = cleanText(body.content, 900);
      if (!postId || content.length < 2) return reply({ error: "Escribe un comentario de al menos 2 caracteres." }, 400, origin);
      if (containsContactDetails(content)) return reply({ error: "Por seguridad, no publiques teléfonos, correos, enlaces ni datos de contacto." }, 400, origin);
      if (!(await rateLimit(admin, "nexora_global_comments", user.id, 60, 12))) return reply({ error: "Alcanzaste el límite de comentarios por hora. Inténtalo más tarde." }, 429, origin);
      const { data: post, error: postError } = await admin.from("nexora_global_posts")
        .select("id").eq("id", postId).eq("status", "published").maybeSingle();
      if (postError) throw postError;
      if (!post) return reply({ error: "Esta publicación ya no está disponible." }, 404, origin);
      const { data, error } = await admin.from("nexora_global_comments")
        .insert({ post_id: postId, user_id: user.id, body: content, status: "pending" })
        .select("id,author_alias,status,created_at").single();
      if (error) throw error;
      return reply({ ok: true, comment: data, message: "Tu comentario fue enviado a revisión antes de mostrarse." }, 200, origin);
    }

    if (action === "report") {
      const postId = cleanText(body.post_id, 50) || null;
      const commentId = cleanText(body.comment_id, 50) || null;
      const reason = cleanText(body.reason, 30);
      const details = cleanText(body.details, 500) || null;
      if (!!postId === !!commentId || !reportReasons.has(reason)) return reply({ error: "Selecciona un motivo válido para reportar una publicación o comentario." }, 400, origin);
      if (!(await rateLimit(admin, "nexora_global_reports", user.id, 1440, 10, "reporter_id"))) return reply({ error: "Alcanzaste el límite diario de reportes." }, 429, origin);
      const { error } = await admin.from("nexora_global_reports").insert({
        reporter_id: user.id, post_id: postId, comment_id: commentId, reason, details,
      });
      if (error) throw error;
      return reply({ ok: true, message: "Gracias. El reporte fue enviado al equipo de moderación." }, 200, origin);
    }

    if (action === "rate") {
      const rating = Number(body.rating);
      const feedback = cleanText(body.feedback, 700);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) return reply({ error: "Selecciona una calificación de 1 a 5 estrellas." }, 400, origin);
      if (containsContactDetails(feedback)) return reply({ error: "No incluyas teléfonos, correos, enlaces ni datos de contacto en tu opinión." }, 400, origin);
      const { error } = await admin.from("nexora_ratings").upsert({
        user_id: user.id, rating, feedback: feedback || null,
        feedback_status: feedback ? "pending" : "published", updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
      if (error) throw error;
      const { data: ratings, error: ratingError } = await admin.from("nexora_ratings").select("rating");
      if (ratingError) throw ratingError;
      const values = (ratings || []).map(row => Number(row.rating)).filter(value => value >= 1 && value <= 5);
      return reply({
        ok: true,
        ratingSummary: { count: values.length, average: values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length * 10) / 10 : 0 },
        feedbackStatus: feedback ? "pending" : "none",
        message: feedback ? "Gracias por calificar NEXORA. Tu opinión escrita quedará en revisión antes de publicarse." : "¡Gracias por calificar NEXORA!",
      }, 200, origin);
    }

    if (action === "delete_own_pending_post" || action === "delete_own_pending_comment") {
      const id = cleanText(body.id, 50);
      if (!id) return reply({ error: "Elemento no válido." }, 400, origin);
      const table = action === "delete_own_pending_post" ? "nexora_global_posts" : "nexora_global_comments";
      const { error, count } = await admin.from(table).delete({ count: "exact" })
        .eq("id", id).eq("user_id", user.id).eq("status", "pending");
      if (error) throw error;
      return reply({ ok: true, deleted: (count || 0) > 0 }, 200, origin);
    }

    return reply({ error: "Acción comunitaria no reconocida." }, 400, origin);
  } catch (error) {
    console.error("NEXORA Conecta", error);
    return reply({ error: "No se pudo completar la acción comunitaria. Inténtalo de nuevo." }, 500, origin);
  }
});
