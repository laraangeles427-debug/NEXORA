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
  const { data: privacyConsent, error: privacyConsentError } = await admin.from("nexora_privacy_consents").select("policy_version").eq("user_id", user.id).eq("policy_version", "2026-12-05-v3").maybeSingle();
  if (privacyConsentError) return json({ error: "No se pudo verificar la aceptación del aviso de privacidad." }, 503);
  if (!privacyConsent) return json({ error: "Antes de continuar, debes aceptar el aviso de privacidad y confirmar la autorización de uso." }, 403);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Solicitud no válida." }, 400); }

  if (body.action === "progress") {
    const { data: attempts, error: progressError } = await admin.from("nexora_assessment_attempts")
      .select("request_id,area,level,question_count,correct_count,percent,passed,submitted_at")
      .eq("user_id", user.id).order("submitted_at", { ascending: true });
    if (progressError) return json({ error: "No se pudo recuperar el historial de evaluaciones." }, 500);
    return json({ attempts: attempts || [] });
  }

  if (body.action === "issue_certificate") {
    const certificateType = String(body.certificate_type || "");
    const area = String(body.area || "");
    const level = String(body.level || "");
    const validAreas = ["finanzas", "contabilidad", "tributacion", "tecnologia", "inclusion"];
    const routeLevels = [
      "basico", "intermedio", "avanzado",
      ...Array.from({ length: 17 }, (_, i) => "nivel_" + String(i + 4).padStart(2, "0")),
    ];
    let score = 0;
    let certificateArea: string | null = null;
    let certificateLevel: string | null = null;

    if (certificateType === "level") {
      if (!validAreas.includes(area) || ![...routeLevels, "integrador"].includes(level)) {
        return json({ error: "Área o nivel no válido para la constancia." }, 400);
      }
      const { data: bestAttempt, error: attemptError } = await admin.from("nexora_assessment_attempts")
        .select("percent,passed").eq("user_id", user.id).eq("area", area).eq("level", level)
        .eq("passed", true).order("percent", { ascending: false }).limit(1).maybeSingle();
      if (attemptError) return json({ error: "No se pudo verificar la evaluación aprobada." }, 500);
      if (!bestAttempt || Number(bestAttempt.percent) < 70) {
        return json({ error: "No existe una evaluación aprobada registrada para emitir esta constancia." }, 403);
      }
      score = Number(bestAttempt.percent);
      certificateArea = area;
      certificateLevel = level;
    } else if (certificateType === "area" || certificateType === "integral") {
      const areas = certificateType === "area" ? [area] : validAreas;
      if (certificateType === "area" && !validAreas.includes(area)) {
        return json({ error: "Área no válida para el reconocimiento." }, 400);
      }
      const { data: passedAttempts, error: attemptsError } = await admin.from("nexora_assessment_attempts")
        .select("area,level,percent").eq("user_id", user.id).eq("passed", true)
        .in("area", areas).in("level", routeLevels);
      if (attemptsError) return json({ error: "No se pudo verificar la ruta de aprendizaje." }, 500);
      const bestByLevel = new Map<string, number>();
      for (const attempt of passedAttempts || []) {
        const key = attempt.area + "|" + attempt.level;
        bestByLevel.set(key, Math.max(bestByLevel.get(key) || 0, Number(attempt.percent) || 0));
      }
      const expected = areas.flatMap(item => routeLevels.map(itemLevel => item + "|" + itemLevel));
      const missing = expected.filter(key => !bestByLevel.has(key) || bestByLevel.get(key)! < 70);
      if (missing.length) {
        return json({ error: "Aún faltan niveles aprobados en el servidor para emitir este reconocimiento.", missing_count: missing.length }, 403);
      }
      score = Math.round(expected.reduce((sum, key) => sum + (bestByLevel.get(key) || 0), 0) / expected.length);
      certificateArea = certificateType === "area" ? area : null;
      certificateLevel = null;
    } else {
      return json({ error: "Tipo de constancia no válido." }, 400);
    }

    let existingQuery = admin.from("nexora_certificates")
      .select("certificate_code,certificate_type,area,level,score,holder_name,issued_at,revoked_at")
      .eq("user_id", user.id).eq("certificate_type", certificateType);
    if (certificateType === "level") existingQuery = existingQuery.eq("area", certificateArea).eq("level", certificateLevel);
    if (certificateType === "area") existingQuery = existingQuery.eq("area", certificateArea);
    const { data: existingCertificate, error: existingError } = await existingQuery.maybeSingle();
    if (existingError) return json({ error: "No se pudo consultar el registro de constancias." }, 500);
    if (existingCertificate) {
      return json({
        certificate: existingCertificate,
        verification_url: "https://laraangeles427-debug.github.io/NEXORA/verificar.html?code=" + existingCertificate.certificate_code
      });
    }

    const randomBytes = new Uint8Array(16);
    crypto.getRandomValues(randomBytes);
    const certificateCode = "NX-" + [...randomBytes].map(value => value.toString(16).padStart(2, "0")).join("").toUpperCase();
    const holderName = String(body.holder_name || user.user_metadata?.display_name || "Estudiante NEXORA").replace(/[<>]/g, "").trim().slice(0, 80) || "Estudiante NEXORA";
    const { data: issued, error: issueError } = await admin.from("nexora_certificates").insert({
      certificate_code: certificateCode,
      user_id: user.id,
      certificate_type: certificateType,
      area: certificateArea,
      level: certificateLevel,
      score,
      holder_name: holderName
    }).select("certificate_code,certificate_type,area,level,score,holder_name,issued_at,revoked_at").single();
    if (issueError) return json({ error: "No se pudo registrar la emisión de la constancia." }, 500);
    return json({
      certificate: issued,
      verification_url: "https://laraangeles427-debug.github.io/NEXORA/verificar.html?code=" + issued.certificate_code
    });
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

    // Los 20 niveles de cada área tienen preguntas activas en el banco.
    const routeLevels = [
      "basico", "intermedio", "avanzado",
      ...Array.from({ length: 17 }, (_, i) => "nivel_" + String(i + 4).padStart(2, "0")),
    ];
    if (!routeLevels.includes(level) && level !== "integrador") {
      return json({ error: "El nivel solicitado no pertenece a la ruta publicada." }, 400);
    }

    // La secuencia se controla en el servidor para impedir saltos manipulando el navegador.
    const routeIndex = routeLevels.indexOf(level);
    const requiredPassedLevels: Record<string, string[]> = {
      intermedio: ["basico"],
      avanzado: ["basico", "intermedio"],
      integrador: ["basico", "intermedio", "avanzado"],
    };
    if (level === "nivel_04") requiredPassedLevels[level] = ["integrador"];
    else if (routeIndex >= 4) requiredPassedLevels[level] = [routeLevels[routeIndex - 1]];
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
    const { data: bankRows, error: bankError } = await admin.from("nexora_assessment_questions")
      .select("id,prompt,options,correct_index,explanation,skill,level,bank_version")
      .eq("area", area).in("level", level === "integrador" ? ["basico", "intermedio", "avanzado"] : [level]).eq("active", true);
    if (bankError) return json({ error: "No se pudo consultar el banco de preguntas." }, 500);
    const bank = bankRows || [];
    const bankVersions = [...new Set(bank.map(q => Number(q.bank_version) || 1))];
    if (bankVersions.length > 1) return json({ error: "El banco de este nivel tiene versiones mezcladas. Contacta al equipo NEXORA." }, 409);
    const bankVersion = bankVersions[0] || 1;
    let available = bank.filter(q => !excludedPractice.has(normalize(q.prompt)) && !excludedPrevious.has(normalize(q.prompt)));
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
      if (available.length < 6) available = (bank || []).filter(q => !excludedPractice.has(normalize(q.prompt)));
      if (available.length < 6) return json({ error: "No hay suficientes preguntas publicadas para esta evaluación de seis preguntas." }, 409);
      chosen = shuffle(available).slice(0, 6);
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
      .insert({ user_id: user.id, request_id: requestId, area, level, bank_version: bankVersion, question_ids: questionIds, answer_keys: answerKeys, expires_at: expiresAt })
      .select("id").single();
    if (sessionError) return json({ error: "No se pudo iniciar la evaluación." }, 500);
    return json({ session_id: session.id, questions: publicQuestions, expires_at: expiresAt });
  }

  if (body.action === "submit") {
    const sessionId = String(body.session_id || "");
    const answers = body.answers;
    if (!/^[0-9a-f-]{36}$/i.test(sessionId) || !Array.isArray(answers) || answers.length < 6 || answers.length > 30 ||
        answers.some((x: unknown) => !Number.isInteger(x) || Number(x) < 0 || Number(x) > 5)) {
      return json({ error: "Las respuestas enviadas no tienen un formato válido." }, 400);
    }

    const { data: session, error: readError } = await admin.from("nexora_assessment_sessions")
      .select("id,request_id,area,level,question_ids,answer_keys,expires_at,submitted_at,submitted_answers")
      .eq("id", sessionId).eq("user_id", user.id).maybeSingle();
    if (readError || !session) return json({ error: "No se encontró esta evaluación." }, 404);
    if (new Date(session.expires_at).getTime() < Date.now() && !session.submitted_at) {
      return json({ error: "El tiempo de esta evaluación terminó. Inicia una nueva." }, 410);
    }
    if (!Array.isArray(session.question_ids) || session.question_ids.length < 4 || session.question_ids.length > 30 ||
        !Array.isArray(session.answer_keys) || session.answer_keys.length !== session.question_ids.length ||
        answers.length !== session.question_ids.length) {
      return json({ error: "La evaluación guardada está incompleta." }, 500);
    }

    const { data: questions, error: questionsError } = await admin.from("nexora_assessment_questions")
      .select("id,prompt,explanation,skill").in("id", session.question_ids);
    if (questionsError || !questions || questions.length !== session.question_ids.length) {
      return json({ error: "No se pudieron recuperar todas las preguntas de esta evaluación." }, 500);
    }

    // Un único RPC registra el intento y cierra la sesión dentro de una transacción.
    // Si el navegador reenvía la misma entrega tras un corte de red, se recupera el resultado previo.
    const { data: finalized, error: finalizeError } = await admin.rpc("finalize_nexora_assessment", {
      p_session_id: session.id,
      p_user_id: user.id,
      p_answers: answers,
    });
    if (finalizeError) {
      const message = String(finalizeError.message || "");
      if (message.includes("ya fue enviada con otras respuestas")) {
        return json({ error: "Esta evaluación ya fue entregada. No se pueden modificar las respuestas." }, 409);
      }
      if (message.includes("expirado")) return json({ error: "El tiempo de esta evaluación terminó. Inicia una nueva." }, 410);
      console.error("NEXORA finalize assessment:", finalizeError.message);
      return json({ error: "No se pudo guardar el resultado de forma segura. La sesión sigue disponible para volver a intentarlo." }, 500);
    }

    let finalAnswers: number[] = answers.map(Number);
    let correctCount: number;
    let percent: number;
    let passed: boolean;
    if (finalized?.already_submitted) {
      finalAnswers = Array.isArray(finalized.submitted_answers) ? finalized.submitted_answers.map(Number) : [];
      const { data: previousAttempt, error: attemptError } = await admin.from("nexora_assessment_attempts")
        .select("correct_count,question_count,percent,passed")
        .eq("user_id", user.id).eq("request_id", session.request_id).maybeSingle();
      if (attemptError || !previousAttempt || finalAnswers.length !== session.question_ids.length) {
        return json({ error: "La evaluación ya fue enviada, pero no se pudo recuperar su resultado. Contacta al equipo NEXORA." }, 500);
      }
      correctCount = Number(previousAttempt.correct_count);
      percent = Number(previousAttempt.percent);
      passed = previousAttempt.passed === true;
    } else {
      correctCount = Number(finalized?.correct_count);
      percent = Number(finalized?.percent);
      passed = finalized?.passed === true;
    }

    const byId = new Map(questions.map(q => [q.id, q]));
    const skillGroups = new Map<string, { correct: number; total: number }>();
    const review = session.question_ids.map((id: string, i: number) => {
      const q = byId.get(id)!;
      const correct = Number(finalAnswers[i]) === Number(session.answer_keys[i]);
      const skill = q.skill || "Aplicación";
      const group = skillGroups.get(skill) || { correct: 0, total: 0 };
      group.total++;
      if (correct) group.correct++;
      skillGroups.set(skill, group);
      return { prompt: q.prompt, correct, explanation: q.explanation || "", skill };
    });
    const skills = [...skillGroups.entries()].map(([name, v]) => ({
      name, correct: v.correct, total: v.total, percent: Math.round(v.correct / v.total * 100),
    }));

    return json({ score: correctCount, total: session.question_ids.length, percent, passed, skills, review });
  }

  return json({ error: "Acción no reconocida." }, 400);
});