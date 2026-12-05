import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: cors });
const normalize = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const random = new Uint32Array(1);
    crypto.getRandomValues(random);
    const j = random[0] % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método no permitido." }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return json({ error: "Configuración del servidor incompleta." }, 500);

  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return json({ error: "Inicia sesión para realizar una evaluación." }, 401);

  const authClient = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  const user = authData?.user;
  if (authError || !user) return json({ error: "La sesión no es válida. Vuelve a iniciar sesión." }, 401);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Solicitud no válida." }, 400); }

  if (body.action === "progress") {
    const { data: attempts, error: progressError } = await admin.from("nexora_assessment_attempts")
      .select("request_id,area,level,question_count,correct_count,percent,passed,submitted_at")
      .eq("user_id", user.id).order("submitted_at", { ascending: true });
    if (progressError) return json({ error: "No se pudo recuperar el historial de evaluaciones." }, 500);
    return json({ attempts: attempts || [] });
  }

  if (body.action === "start") {
    const area = String(body.area || "");
    const level = String(body.level || "");
    const requestId = String(body.request_id || "");
    if (!["finanzas", "contabilidad", "tributacion", "tecnologia", "inclusion"].includes(area) ||
        !["basico", "intermedio", "avanzado", "nivel_04", "nivel_05", "nivel_06", "nivel_07", "nivel_08", "nivel_09", "nivel_10", "nivel_11", "nivel_12", "nivel_13", "nivel_14", "nivel_15", "nivel_16", "nivel_17", "nivel_18", "nivel_19", "nivel_20", "integrador"].includes(level) ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) {
      return json({ error: "Área, nivel o identificador de evaluación no válido." }, 400);
    }

    // Solo se permiten evaluaciones de niveles que tienen recorrido de aula publicado.
    // Los niveles 4–20 permanecen en preparación hasta integrar sus clases y actividades.
    const publishedLevels = ["basico", "intermedio", "avanzado"];
    if (!publishedLevels.includes(level) && level !== "integrador") {
      return json({ error: "Este nivel todavía está en preparación y no se encuentra habilitado para evaluación." }, 409);
    }

    // La secuencia se verifica en servidor; no basta con desbloquear botones en el navegador.
    const requiredPassedLevels: Record<string, string[]> = {
      intermedio: ["basico"],
      avanzado: ["basico", "intermedio"],
      integrador: ["basico", "intermedio", "avanzado"],
    };
    const required = requiredPassedLevels[level] || [];
    if (required.length) {
      const { data: completed, error: completedError } = await admin
        .from("nexora_assessment_attempts")
        .select("level")
        .eq("user_id", user.id)
        .eq("area", area)
        .eq("passed", true)
        .in("level", required);
      if (completedError) return json({ error: "No se pudo verificar tu progreso. Inténtalo de nuevo." }, 500);
      const completedLevels = new Set((completed || []).map((row: { level: string }) => row.level));
      const missing = required.filter(requiredLevel => !completedLevels.has(requiredLevel));
      if (missing.length) {
        const next = missing[0] === "basico" ? "Básico" : missing[0] === "intermedio" ? "Intermedio" : "Avanzado";
        return json({ error: `Primero debes aprobar el nivel ${next} para continuar.`, required_level: missing[0] }, 403);
      }
    }

    const { data: existing } = await admin.from("nexora_assessment_sessions")
      .select("id").eq("user_id", user.id).eq("request_id", requestId).maybeSingle();
    if (existing) return json({ error: "Esta evaluación ya fue iniciada. Inicia una nueva." }, 409);

    const excludedPractice = new Set(Array.isArray(body.exclude_prompts)
      ? body.exclude_prompts.filter((x): x is string => typeof x === "string").map(normalize)
      : []);
    const excludedPrevious = new Set(Array.isArray(body.previous_prompts)
      ? body.previous_prompts.filter((x): x is string => typeof x === "string").map(normalize)
      : []);
    const { data: bank, error: bankError } = await admin.from("nexora_assessment_questions")
      .select("id,prompt,options,correct_index,explanation,skill,level")
      .eq("area", area).in("level", level === "integrador" ? ["basico", "intermedio", "avanzado"] : [level]).eq("active", true).eq("bank_version", 1);
    if (bankError) return json({ error: "No se pudo consultar el banco de preguntas." }, 500);
    let available = (bank || []).filter(q => !excludedPractice.has(normalize(q.prompt)) && !excludedPrevious.has(normalize(q.prompt)));
    // En la evaluación integradora se garantiza la presencia de los tres niveles: dos preguntas de cada uno.
    let chosen;
    if (level === "integrador") {
      const byLevel = ["basico", "intermedio", "avanzado"].map((part) =>
        shuffle(available.filter(q => q.level === part)).slice(0, 3)
      );
      if (byLevel.some(group => group.length < 3)) {
        const fallback = (bank || []).filter(q => !excludedPractice.has(normalize(q.prompt)));
        const fallbackGroups = ["basico", "intermedio", "avanzado"].map(part =>
          shuffle(fallback.filter(q => q.level === part)).slice(0, 3)
        );
        if (fallbackGroups.some(group => group.length < 3)) return json({ error: "El banco aún no tiene suficientes preguntas para integrar los tres niveles." }, 409);
        chosen = shuffle(fallbackGroups.flat());
      } else chosen = shuffle(byLevel.flat());
    } else {
      if (available.length < 4) available = (bank || []).filter(q => !excludedPractice.has(normalize(q.prompt)));
      if (available.length < 4) return json({ error: "No hay suficientes preguntas publicadas para este nivel." }, 409);
      chosen = shuffle(available).slice(0, 4);
    }
    const questionIds: string[] = [];
    const answerKeys: number[] = [];
    const publicQuestions = chosen.map((q, index) => {
      const options = Array.isArray(q.options) ? q.options : [];
      const order = shuffle(options.map((label: string, i: number) => ({ label, i })));
      const answerIndex = order.findIndex((x: { i: number }) => x.i === Number(q.correct_index));
      questionIds.push(q.id);
      answerKeys.push(answerIndex);
      return { id: q.id, prompt: q.prompt, options: order.map((x: { label: string }) => x.label), skill: q.skill || "Aplicación" };
    });
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    const { data: session, error: sessionError } = await admin.from("nexora_assessment_sessions")
      .insert({ user_id: user.id, request_id: requestId, area, level, question_ids: questionIds, answer_keys: answerKeys, expires_at: expiresAt })
      .select("id").single();
    if (sessionError) return json({ error: "No se pudo iniciar la evaluación." }, 500);
    return json({ session_id: session.id, questions: publicQuestions, expires_at: expiresAt });
  }

  if (body.action === "submit") {
    const sessionId = String(body.session_id || "");
    const answers = body.answers;
    if (!/^[0-9a-f-]{36}$/i.test(sessionId) || !Array.isArray(answers) || answers.length < 4 || answers.length > 30 ||
        answers.some((x: unknown) => !Number.isInteger(x) || Number(x) < 0 || Number(x) > 5)) {
      return json({ error: "Las respuestas enviadas no tienen un formato válido." }, 400);
    }
    const { data: session, error: readError } = await admin.from("nexora_assessment_sessions")
      .select("id,request_id,area,level,question_ids,answer_keys,expires_at,submitted_at")
      .eq("id", sessionId).eq("user_id", user.id).maybeSingle();
    if (readError || !session) return json({ error: "No se encontró esta evaluación." }, 404);
    if (session.submitted_at) return json({ error: "Esta evaluación ya fue calificada." }, 409);
    if (new Date(session.expires_at).getTime() < Date.now()) return json({ error: "El tiempo de esta evaluación terminó. Inicia una nueva." }, 410);
    if (!Array.isArray(session.question_ids) || session.question_ids.length < 4 || session.question_ids.length > 30 ||
        !Array.isArray(session.answer_keys) || session.answer_keys.length !== session.question_ids.length ||
        answers.length !== session.question_ids.length) {
      return json({ error: "La evaluación guardada está incompleta." }, 500);
    }
    const { data: questions, error: questionsError } = await admin.from("nexora_assessment_questions")
      .select("id,prompt,explanation,skill").in("id", session.question_ids);
    if (questionsError || !questions || questions.length !== session.question_ids.length) return json({ error: "No se pudieron recuperar todas las preguntas de esta evaluación." }, 500);

    const claimed = await admin.from("nexora_assessment_sessions")
      .update({ submitted_at: new Date().toISOString() })
      .eq("id", session.id).eq("user_id", user.id).is("submitted_at", null).gt("expires_at", new Date().toISOString())
      .select("id").maybeSingle();
    if (claimed.error || !claimed.data) return json({ error: "La evaluación ya fue enviada o expiró." }, 409);

    const byId = new Map(questions.map(q => [q.id, q]));
    let correctCount = 0;
    const skillGroups = new Map<string, { correct: number; total: number }>();
    const review = session.question_ids.map((id: string, i: number) => {
      const q = byId.get(id)!;
      const correct = Number(answers[i]) === Number(session.answer_keys[i]);
      if (correct) correctCount++;
      const skill = q.skill || "Aplicación";
      const group = skillGroups.get(skill) || { correct: 0, total: 0 };
      group.total++;
      if (correct) group.correct++;
      skillGroups.set(skill, group);
      return { prompt: q.prompt, correct, explanation: q.explanation || "", skill };
    });
    const percent = Math.round(correctCount / session.question_ids.length * 100);
    const passed = percent >= 70;
    const skills = [...skillGroups.entries()].map(([name, v]) => ({
      name, correct: v.correct, total: v.total, percent: Math.round(v.correct / v.total * 100),
    }));
    const { error: insertError } = await admin.from("nexora_assessment_attempts").insert({
      user_id: user.id, request_id: session.request_id, area: session.area, level: session.level,
      bank_version: 1, question_count: session.question_ids.length, correct_count: correctCount, percent, passed,
    });
    if (insertError) return json({ error: "No se pudo guardar el resultado. Contacta al equipo NEXORA." }, 500);
    return json({ score: correctCount, total: session.question_ids.length, percent, passed, skills, review });
  }

  return json({ error: "Acción no reconocida." }, 400);
});