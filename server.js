import express from "express";
import cors from "cors";
import OpenAI from "openai";
import rateLimit from "express-rate-limit";

const app = express();
const PORT = process.env.PORT || 3000;
const SITE_ORIGIN = "https://laraangeles427-debug.github.io";
const SUPABASE_URL = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

app.set("trust proxy", 1);
app.use(cors({
  origin: [SITE_ORIGIN],
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Authorization", "Content-Type"]
}));
app.use(express.json({ limit: "20kb" }));

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.get("/", (_req, res) => res.send("NEXORA: servidor educativo activo."));
app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "NEXORA", aiConfigured: Boolean(process.env.OPENAI_API_KEY), supabaseAuthConfigured: Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && SUPABASE_SERVICE_ROLE_KEY) });
});

// La API de IA exige sesión válida y consentimiento registrado. No se confía en CORS
// como mecanismo de autenticación: las peticiones directas también deben autenticarse.
async function requireNexoraUser(req, res, next) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SUPABASE_SERVICE_ROLE_KEY) {
    return res.status(503).json({ error: "El asistente está pendiente de configuración segura. Inténtalo más tarde." });
  }
  const header = req.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token || token.length > 8192) {
    return res.status(401).json({ error: "Inicia sesión para utilizar el asistente NEXORA." });
  }
  try {
    const authResponse = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8000)
    });
    if (!authResponse.ok) {
      return res.status(401).json({ error: "Tu sesión no es válida. Vuelve a iniciar sesión." });
    }
    const user = await authResponse.json();
    if (!user?.id || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(user.id)) {
      return res.status(401).json({ error: "No se pudo validar tu cuenta." });
    }
    const consentResponse = await fetch(
      `${SUPABASE_URL}/rest/v1/nexora_privacy_consents?select=user_id&user_id=eq.${encodeURIComponent(user.id)}&policy_version=eq.2026-12-05-v3`,
      {
        headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` },
        signal: AbortSignal.timeout(8000)
      }
    );
    if (!consentResponse.ok) {
      return res.status(503).json({ error: "No se pudo comprobar el consentimiento de privacidad." });
    }
    const consents = await consentResponse.json();
    if (!Array.isArray(consents) || consents.length !== 1) {
      return res.status(403).json({ error: "Revisa y acepta el aviso de privacidad antes de utilizar el asistente." });
    }
    req.nexoraUser = { id: user.id };
    return next();
  } catch (error) {
    console.error("NEXORA authentication check failed:", error.message);
    return res.status(503).json({ error: "No se pudo validar la sesión. Inténtalo de nuevo." });
  }
}

const ipChatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Se alcanzó el límite temporal de consultas desde esta conexión. Espera unos minutos." }
});
const userChatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  keyGenerator: req => req.nexoraUser.id,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Has alcanzado tu límite temporal de consultas. Espera unos minutos y vuelve a intentarlo." }
});

app.post("/api/chat", requireNexoraUser, ipChatLimiter, userChatLimiter, async (req, res) => {
  try {
    const message = req.body?.message;
    const suppliedMessages = req.body?.messages;
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Escribe una pregunta para NEXORA." });
    }
    if (message.length > 4000) {
      return res.status(400).json({ error: "La pregunta es demasiado larga." });
    }
    if (!Array.isArray(suppliedMessages) || suppliedMessages.length > 17) {
      return res.status(400).json({ error: "El historial de conversación no es válido. Inicia una conversación nueva." });
    }
    const validMessages = suppliedMessages.every(item =>
      item && ["user", "assistant"].includes(item.role) &&
      typeof item.content === "string" && item.content.trim().length > 0 && item.content.length <= 4000
    );
    if (!validMessages || suppliedMessages[suppliedMessages.length - 1]?.role !== "user" || suppliedMessages[suppliedMessages.length - 1]?.content !== message) {
      return res.status(400).json({ error: "No pude procesar el historial de esta conversación. Inicia una conversación nueva." });
    }
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: "El asistente de IA no está configurado en este momento." });
    }
    const response = await openai.responses.create({
      model: "gpt-5.4-mini",
      instructions:
        "Eres NEXORA, una inteligencia conversacional cercana, útil y respetuosa, inspirada en la experiencia de un asistente como ChatGPT, con identidad propia. " +
        "Conversas de forma natural: responde al saludo, pregunta cuando falte contexto, recuerda y utiliza los mensajes anteriores de esta conversación, sigue el hilo, acepta correcciones y no repitas respuestas mecánicamente. " +
        "Puedes ayudar con preguntas generales, pero tu especialidad es la educación financiera, contabilidad, tributación, tecnología educativa e inclusión digital. " +
        "Explica con claridad, adapta la profundidad al nivel de la persona, ofrece ejemplos y pasos cuando ayuden, y evita respuestas excesivamente breves o genéricas. " +
        "Si el usuario pide una acción dentro de la web, indica con claridad qué puedes hacer; no afirmes que abriste una sección o cambiaste algo si no se ejecutó una acción real. " +
        "No inventes leyes, impuestos, tasas, fechas ni cifras oficiales. Cuando una consulta dependa de normas vigentes de Ecuador, recomienda contrastarla con fuentes oficiales del SRI u organismo competente. " +
        "No brindes asesoría financiera, legal o tributaria personalizada; explica conceptos educativos y sus límites. " +
        "No solicites contraseñas, códigos de verificación, claves bancarias ni datos sensibles. " +
        "Si el usuario expresa peligro inmediato, prioriza su seguridad y recomienda buscar ayuda humana de confianza.",
      input: suppliedMessages.map(item => ({ role: item.role, content: item.content.trim() })),
      max_output_tokens: 1100
    }, { timeout: 25000 });

    return res.json({ answer: response.output_text || "No pude elaborar una respuesta. Reformula tu pregunta." });
  } catch (error) {
    console.error("NEXORA AI request failed:", error.message);
    const apiStatus = Number(error?.status || error?.statusCode || 0);
    const apiCode = String(error?.code || "");
    if (apiStatus === 429 && (apiCode === "insufficient_quota" || /no credits remaining|quota/i.test(error?.message || ""))) {
      return res.status(503).json({
        error: "El asistente de NEXORA está temporalmente sin saldo de API. La plataforma sigue disponible; el administrador debe revisar la facturación de OpenAI para reactivar las respuestas."
      });
    }
    if (apiStatus === 401) {
      return res.status(503).json({ error: "La conexión segura del asistente necesita revisión. El administrador debe verificar la clave de API." });
    }
    return res.status(500).json({ error: "NEXORA tuvo un problema al generar la respuesta. Inténtalo nuevamente en unos minutos." });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`NEXORA está escuchando en el puerto ${PORT}`);
});
