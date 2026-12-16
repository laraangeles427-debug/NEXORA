import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const html = read("index.html");
const assessment = read("supabase/functions/nexora-assessments/index.ts");
const accountDelete = read("supabase/functions/nexora-account-delete/index.ts");
const readme = read("README.md");
const curriculum = read("docs/arquitectura-curricular-100-niveles.md");
const sw = read("sw.js");
const voice = read("voice-conversation.js");
const server = read("server.js");
const verifier = read("verificar.html");
const rlsMigration = read("supabase/migrations/202612050006_nexora_browser_rls_policies.sql");
const certificateMigration = read("supabase/migrations/202612050007_nexora_verifiable_certificates.sql");
const verifyFunction = read("supabase/functions/nexora-verify-certificate/index.ts");
const baseCurriculum = read("curriculum-2026.js");
const manifest = read("manifest.webmanifest");
const denyMigration = read("supabase/migrations/202612050009_nexora_explicit_client_denials_and_index_cleanup.sql");
const communityMigration = read("supabase/migrations/202612150001_nexora_community_pulse.sql");
const communityHardeningMigration = read("supabase/migrations/202612150002_nexora_community_pulse_edge_rpc.sql");
const communityFunction = read("supabase/functions/nexora-community-pulse/index.ts");
const communityFeedMigration = read("supabase/migrations/202612150003_nexora_global_feed_comments_ratings.sql");
const communityCleanupMigration = read("supabase/migrations/202612150004_nexora_community_account_cleanup.sql");
const communityIndexesMigration = read("supabase/migrations/20261215230050_nexora_community_foreign_key_indexes.sql");
const communityFeedFunction = read("supabase/functions/nexora-community/index.ts");
const i18n = read("nexora-i18n.js");
const accessibility = read("nexora-accessibility.js");
const games = read("nexora-juega.js");
const gamesCss = read("nexora-juega.css");
const professionalTools = read("nexora-360-professional-tools.js");
const professionalToolsCss = read("nexora-360-professional-tools.css");
const professionalToolsDoc = read("docs/herramientas-profesionales-nexora-360.md");
const classroom = read("aula.html");
const sampleLesson = read("clase-finanzas.html");
const certificateVerifier = read("verificar.html");
const professionalCurriculum = read("curriculum-profesional-2026.js");
const aiDocumentation = read("docs/configuracion-asistente-ia.md");
const auditDocumentation = read("docs/auditoria-tecnica-y-accesibilidad.md");

const checks = [];
const check = (name, ok, detail = "") => checks.push({ name, ok: Boolean(ok), detail });

const curriculumContext = { window: {} };
try {
  vm.runInNewContext(baseCurriculum, curriculumContext, { filename: "curriculum-2026.js" });
  vm.runInNewContext(professionalCurriculum, curriculumContext, { filename: "curriculum-profesional-2026.js" });
  const baseRoutes = curriculumContext.window.NEXORA_CURRICULA_2026 || {};
  const specialistRoutes = curriculumContext.window.NEXORA_PROFESSIONAL_CURRICULA_2026 || {};
  const expectedBase = { finanzas: 12, contabilidad: 12, tributacion: 12, tecnologia: 15, inclusion: 15 };
  const areas = Object.keys(expectedBase);
  const routeCountsValid = areas.every((area) =>
    Array.isArray(baseRoutes[area]) &&
    baseRoutes[area].length === expectedBase[area] &&
    Array.isArray(specialistRoutes[area]) &&
    specialistRoutes[area].length === 5 &&
    [...baseRoutes[area], ...specialistRoutes[area]].every((item) => Array.isArray(item) && item.length === 6)
  );
  check("Cinco currículos completos con 20 niveles y seis campos por clase", routeCountsValid);
  const initialLevels = { finanzas: 3, contabilidad: 3, tributacion: 3, tecnologia: 0, inclusion: 0 };
  const uniqueLessonsValid = areas.every((area) => {
    const lessons = [...(baseRoutes[area] || []), ...(specialistRoutes[area] || [])];
    const titles = lessons.map((item) => String(item?.[0] || "").trim().toLocaleLowerCase("es"));
    const fullLessons = lessons.map((item) => JSON.stringify(item));
    return lessons.length + initialLevels[area] === 20 &&
      titles.every(Boolean) && new Set(titles).size === lessons.length &&
      new Set(fullLessons).size === lessons.length;
  });
  check("Cada ruta suma 20 niveles efectivos sin títulos ni lecciones idénticas", uniqueLessonsValid);
  check("Integración de niveles iniciales y especialización según el diseño de cada área",
    html.includes('const offset=(area==="tecnologia"||area==="inclusion")?0:3;') &&
    html.includes("Object.entries(professionalCurricula)") && html.includes("curricula[area]=[...(curricula[area]||[]),...items]") &&
    html.includes("NEXORA_PROFESSIONAL_CURRICULA_2026"));
} catch (error) {
  check("Cinco currículos completos con 20 niveles y seis campos por clase", false, error.message);
}


const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
  .map((match) => match[1])
  .filter((source) => source.trim());
let scriptsValid = true;
for (let i = 0; i < scripts.length; i++) {
  try {
    new vm.Script(scripts[i], { filename: "index.inline-" + (i + 1) + ".js" });
  } catch (error) {
    scriptsValid = false;
    checks.push({ name: "Sintaxis del script " + (i + 1), ok: false, detail: error.message });
  }
}
if (scriptsValid) check("Sintaxis de scripts incrustados", true, scripts.length + " scripts");
for (const [name, source] of [["voice-conversation.js", voice], ["sw.js", sw], ["curriculum-2026.js", baseCurriculum], ["curriculum-profesional-2026.js", professionalCurriculum]]) {
  try { new vm.Script(source, { filename: name }); check("Sintaxis " + name, true); }
  catch (error) { check("Sintaxis " + name, false, error.message); }
}
const verifierScripts = [...verifier.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).filter(Boolean);
let verifierValid = true;
for (const source of verifierScripts) { try { new vm.Script(source, { filename: "verificar.html" }); } catch (_) { verifierValid = false; } }
check("Sintaxis del verificador público", verifierValid && verifierScripts.length > 0);
try { JSON.parse(manifest); check("Manifiesto PWA válido", true); } catch (error) { check("Manifiesto PWA válido", false, error.message); }

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
const duplicates = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
check("Identificadores HTML únicos", duplicates.length === 0, duplicates.join(", "));

const views = [...html.matchAll(/id=["']view-([^"']+)["']/g)].map((m) => m[1]);
const targets = [...html.matchAll(/data-view=["']([^"']+)["']/g)].map((m) => m[1]);
const missing = [...new Set(targets.filter((target) => !views.includes(target)))];
check("Destinos de navegación existentes", missing.length === 0, missing.join(", "));
check("La evaluación ordinaria coincide con las seis preguntas del servidor", html.includes('activeLevelExam.length!==(nexoraExamMode==="integrative"?9:6)') && html.includes("Seis preguntas seleccionadas en el servidor.") && !html.includes("4 preguntas seleccionadas en el servidor."));
check("El progreso refleja las cinco rutas publicadas", ["finanzas","contabilidad","tributacion","tecnologia","inclusion"].every(area => html.includes('key:"'+area+'"') && html.includes('destination:"aprender"')) && !html.includes("Los niveles 4–20 están en preparación.") && !html.includes("la ruta secuencial de niveles y evaluaciones está en preparación."));
check("El progreso reconoce resultados aprobados de historial y porcentaje", html.includes("Number(entry.examPercent)>=70") && html.includes('item.type==="exam"&&Number(item.percent)>=70') && html.includes("window.openLearningArea(area.key)"));

const goTargets = [...html.matchAll(/data-go=["']([^"']+)["']/g)].map((m) => m[1]);
const missingGo = [...new Set(goTargets.filter((target) => !views.includes(target)))];
check("Acciones internas con destino existente", missingGo.length === 0, missingGo.join(", "));

check("Ruta de 20 niveles en el servidor", assessment.includes("length: 17") && assessment.includes('"nivel_" + String(i + 4).padStart(2, "0")'));
check("Progresión secuencial en servidor", assessment.includes("requiredPassedLevels") && assessment.includes('requiredPassedLevels[level] = ["integrador"]'));
check("Entrega transaccional de evaluación", assessment.includes('rpc("finalize_nexora_assessment"') && assessment.includes("submitted_answers"));
check("Control de versión del banco", assessment.includes("bank_version: bankVersion"));
check("Eliminación de cuenta autenticada", accountDelete.includes("auth.getUser(token)") && accountDelete.includes("deleteUser(user.id)"));
check("Consentimiento y aviso de privacidad", html.includes('id="privacyConsent"') && html.includes("nexora_privacy_consents") && html.includes("existingConsentPanel"));
check("Consentimiento exigido por el servidor", assessment.includes("nexora_privacy_consents") && assessment.includes("Antes de continuar, debes aceptar"));
check("Reconsentimiento v4 y aviso de IA y voz", html.includes('NEXORA_PRIVACY_VERSION="2026-12-15-v4"') && html.includes("Tu audio se procesa para responderte") && html.includes("meta.privacy_notice_version===NEXORA_PRIVACY_VERSION") && html.includes('onConflict:"user_id"') && server.includes("policy_version=eq.2026-12-15-v4"));
check("Certificados emitidos por servidor", html.includes("window.NEXORA_DOWNLOAD_LEVEL_CERTIFICATE=async") && html.includes("window.NEXORA_DOWNLOAD_ROUTE_CERTIFICATE=async") && html.includes('action:"issue_certificate"'));
check("Código único y verificación pública", html.includes("VERIFICACIÓN DIGITAL") && verifier.includes("nexora-verify-certificate") && verifyFunction.includes("maskName"));
check("Registros de certificados protegidos", certificateMigration.includes("enable row level security") && certificateMigration.includes("revoke all on public.nexora_certificates from anon, authenticated"));
check("Sin emisión de certificados basada solo en almacenamiento local", html.split("certificateDocument({").length - 1 === 3);
check("Diseño móvil incluido", html.includes('id="nexora-mobile-quality"') && html.includes(".toolbar button{width:44px;height:44px}"));
check("Sin mensajes de ruta en preparación", !html.includes("recorrido de aula en preparación"));
check("Documentación curricular actual", curriculum.includes("100 niveles") && !/75 niveles|600 preguntas/i.test(curriculum));
check("README sin cifras curriculares antiguas", !/75 niveles|600 preguntas|arquitectura-curricular-75/i.test(readme));
check("Service worker con caché versionada", /nexora-shell-v[0-9]+/.test(sw));
check("El aviso de actualización solo aparece cuando existe una versión pendiente", !html.includes('id="updateAppManual"') && html.includes('id="appUpdateBanner"') && html.includes("updateDismissed") && html.includes("registration.waiting"));
check("Consistencia de cinco áreas y 20 niveles", html.includes("TUS CINCO CAMINOS") && html.includes("100 niveles de las cinco áreas") && !/tres áreas|tres caminos|nueve niveles|tres niveles disponibles/i.test(html));
check("Currículo base sin comentario desactualizado", !/75 niveles/i.test(baseCurriculum) && baseCurriculum.includes("niveles 1–15"));
check("Evaluación con seis preguntas aleatorias", assessment.includes("slice(0, 6)") && assessment.includes("answers.length < 6"));
check("Navegación real, niveles y contexto vivo de la sesión en voz Realtime", voice.includes("async function navigate(target, requestedLevel)") && voice.includes("navigate_nexora") && voice.includes("get_page_context") && voice.includes("function getPageContext()") && voice.includes("publishPageContext(true)") && voice.includes('role: "system"') && voice.includes("window.openLearningLesson(target, levelId)") && voice.includes('tecnologia: "Tecnología Educativa"') && voice.includes('inclusion: "Inclusión Digital"') && voice.includes("window.showView(view)") && voice.includes('"disponibilidad": "accesibilidad"') && voice.includes("window.openLearningArea(target)") && voice.includes('"contable": "contabilidad"') && voice.includes('activeView?.id !== "view-aprender"'));
const contextReader = voice.slice(voice.indexOf("function getPageContext()"), voice.indexOf("function readSection()"));
check("NEXO recibe el contexto activo sin volcar datos personales de Perfil o formularios", server.includes("get_page_context") && server.includes("cuenta autenticada actual") && contextReader.includes("Sección visible:") && contextReader.includes("Área de aprendizaje:") && contextReader.includes("const contentRoot = lessonOpen ? $(\"lessonContent\") : null;") && contextReader.includes("sectionHeading") && !contextReader.includes("email") && !contextReader.includes("access_token"));
check("Aviso visible sobre procesamiento de voz", html.includes("Tu audio se procesa para responderte") && html.includes("no compartas contraseñas"));
check("Asistente IA con autenticación y consentimiento", server.includes("requireNexoraUser") && server.includes("nexora_privacy_consents") && server.includes("userChatLimiter"));
check("Cliente IA envía token de sesión", html.includes('Authorization":"Bearer "+accessToken'));
check("Políticas RLS de datos propios", rlsMigration.includes("auth.uid() = user_id") && rlsMigration.includes("nexora_leaderboard_select_opted_in"));
check("Tablas de evaluaciones no expuestas al navegador", !/create policy .*nexora_assessment_(questions|sessions|attempts)/i.test(rlsMigration));
check("Denegación explícita de tablas internas al navegador", denyMigration.includes("using (false) with check (false)") && denyMigration.includes("nexora_certificates_client_deny"));
check("Configuración del asistente documentada", aiDocumentation.includes("SUPABASE_SERVICE_ROLE_KEY") && aiDocumentation.includes("12 por usuario") && aiDocumentation.includes("30 solicitudes por IP"));
check("Estado de auditoría y WCAG documentado", auditDocumentation.includes("WCAG 2.2 AA") && auditDocumentation.includes("prototipo avanzado en validación"));
check("La página pública no contiene clave de servicio", !verifier.includes("SUPABASE_SERVICE_ROLE_KEY"));
check("PWA con verificador en caché y orientación flexible", sw.includes("./verificar.html") && manifest.includes('"orientation": "any"'));
check("Acceso rápido para teclado", html.includes('class="skip-link"') && html.includes('href="#main"'));


check("Fundamentos tributarios iniciales SRI, RUC y RIMPE", html.includes("Conoce al SRI y los impuestos") && html.includes("RUC: identifica y actualiza tu registro") && html.includes("RIMPE: categorías y obligaciones básicas"));
check("Currículo tributario con fuentes oficiales", baseCurriculum.includes("https://www.sri.gob.ec/rimpe") && baseCurriculum.includes("https://www.sri.gob.ec/impuesto-al-valor-agregado-iva") && baseCurriculum.includes("NAC-DGERCGC26-00000009"));
check("Opciones aleatorias con clave de respuesta alineada", assessment.includes("shuffle(options.map") && assessment.includes("order.findIndex") && assessment.includes("answerKeys.push(answerIndex)"));
check("Aviso de privacidad v4 con derechos y reglas para adolescentes", html.includes('NEXORA_PRIVACY_VERSION="2026-12-15-v4"') && html.includes("acceso, rectificación y actualización") && html.includes("desde los 15 años") && html.includes("canal oficial de contacto"));

check("Informe de evaluación protegido contra HTML inyectado", html.includes("report.replaceChildren()") && html.includes("makeReportText") && !html.includes("report.innerHTML="));


check("Practice bank uses distinct misconceptions by all five areas", ["finanzas","contabilidad","tributacion","tecnologia","inclusion"].every(area => new RegExp(area + ":\\{idea:").test(html) && new RegExp(area + ":\\{idea:").test(read("index.html"))));
check("Financial practice includes cost-total and obligation misconceptions", html.includes("revisar el costo total, el plazo y las obligaciones"));
check("Accounting practice distinguishes balancing from correctness", html.includes("el debe y el haber cuadran, todos los registros necesariamente son correctos"));
check("Tax practice checks RUC, activity and current SRI rules", html.includes("verificar la operación, el régimen y el período en el SRI") && html.includes("comprobar el RUC, la actividad y la norma vigente"));
check("Technology and inclusion practices test safe and accessible use", html.includes("comprobar el dominio, el origen y los permisos solicitados") && html.includes("probar distintas formas de acceso y comprensión"));
check("Progress summary accurately describes five areas and 100 levels", html.includes("20 en cada una de las cinco áreas") && !html.includes("base inicial de aprendizaje en las tres primeras áreas"));


check("Generated practical challenges use defined area-specific distractors", html.includes("const challengeOptions=[action,wrong.action,wrong.outcome]") && !html.includes("const challengeOptions=[action,weakAction"));
check("Practical challenge clearly reports success and offers a visible retry after an incorrect choice", html.includes("Volver a elegir una respuesta") && html.includes("Ya puedes iniciar la evaluación de nivel.") && html.includes("La práctica guiada está aprobada."));
check("All generated curriculum lessons escape untrusted text", html.includes("escapeHtml(concept)") && html.includes("escapeHtml(action)") && !html.includes("<h4>3. Caso aplicado</h4>") && html.includes("escapeHtml(example)") && html.includes("escapeHtml(outcome)"));
check("Menú principal organizado por funciones", html.includes("APRENDIZAJE") && html.includes("EXPERIENCIAS") && html.includes("CUENTA Y RECURSOS") && html.includes('aria-haspopup="true"'));
check("Menú accesible con cierre por teclado y clic exterior", html.includes('event.key==="Escape"') && html.includes("closeNexoraMenu"));
check("Etiqueta accesible del menú se mantiene actualizada al navegar", html.includes('setAttribute("aria-label","Abrir menú de secciones y herramientas")') && !html.includes('setAttribute("aria-label","Abrir menú de más funciones")'));
check("Documentación identifica el aviso de privacidad v3", read("README.md").includes("aviso v3 (05-12-2026)"));
check("README usa saltos de línea reales y fecha de estado vigente", !read("README.md").includes("\\n-") && read("README.md").includes("Estado funcional actualizado — 15-12-2026"));
check("NEXORA Lab identifica correctamente la hoja de ruta", html.includes("NEXORA · PRÓXIMAMENTE") && html.includes("El laboratorio seguirá creciendo.") && html.includes("lab-roadmap-grid") && !html.includes("NEXUS · PRÓXIMAMENTE"));
check("Las experiencias futuras no se presentan como funciones activas", html.includes("Se mostrarán aquí cuando estén listas para utilizarse.") && html.includes("EN DESARROLLO") && html.includes("EN PLANIFICACIÓN"));
check("El Lab evita duplicar las misiones de presupuesto y tributación", !html.includes("MISIÓN 04 · EDUCACIÓN FINANCIERA</span><h3>Mi presupuesto</h3>") && !html.includes("MISIÓN 05 · TRIBUTACIÓN</span><h3>Desafío tributario</h3>"));


const roadmapNamesMatch = html.match(/const roadmapNames=\[([^\]]+)\];/);
const roadmapNameCount = roadmapNamesMatch ? (roadmapNamesMatch[1].match(/"[^"]+"/g) || []).length : 0;
check("La hoja de ruta de certificados contiene veinte niveles", roadmapNameCount === 20);
check("La interfaz de certificados describe veinte niveles evaluables", html.includes("20 niveles evaluables por área") && !html.includes("tres niveles evaluables por área"));
check("Los veinte niveles aparecen disponibles en la hoja de ruta", html.includes('el.className="roadmap-level active"') && !html.includes('(number<=3?"active":"pending")'));
check("La interfaz informa correctamente la verificación pública por código", html.includes("código único que puede consultarse en la página pública de verificación") && !html.includes("verificación pública de autenticidad todavía no está implementada"));
check("La página pública consulta la función de verificación desplegada", verifier.includes("nexora-verify-certificate") && verifier.includes("functions/v1/"));
check("La verificación pública enmascara el nombre y contempla revocaciones", verifyFunction.includes("maskName") && verifyFunction.includes("revoked_at") && verifyFunction.includes('"revoked"'));
check("La emisión de constancias exige un intento aprobado con al menos 70 por ciento", assessment.includes('.eq("passed", true)') && assessment.includes("Number(bestAttempt.percent) < 70"));
check("Las distinciones de área e integral exigen la ruta completa de veinte y cien niveles", assessment.includes('Array.from({ length: 17 }') && assessment.includes('areas.flatMap(item => routeLevels.map') && html.includes("100 niveles de las cinco áreas"));
check("La clasificación se puede consultar sin aceptar aparecer en ella", html.includes("Cualquier cuenta autenticada puede consultar la liga") && !html.includes('if(!opt.checked){setStatus("Activa la casilla si deseas aparecer. Es opcional.");table.replaceChildren();return;}') && html.includes('.eq("opted_in",true)'));
check("La clasificación publica alias y métricas, no correos electrónicos", html.includes('select("user_id,display_name,xp,level,streak,badges")') && html.includes("Tu alias, nivel, racha e insignias son visibles solo si decides participar"));


check("NEXORA Pulso crea una tabla de respuestas por participante y tema", communityMigration.includes("create table if not exists public.nexora_community_votes") && communityMigration.includes("primary key (user_id, prompt_id)"));
check("NEXORA Pulso valida temas y opciones permitidas en la base de datos", communityMigration.includes("nexora_community_votes_valid_choice") && communityMigration.includes("'cashflow-priority'") && communityMigration.includes("'finance-habit'"));
check("Las respuestas de Pulso tienen RLS y solo cada persona puede leer su voto", communityMigration.includes("enable row level security") && communityHardeningMigration.includes("nexora_community_votes_select_own") && communityHardeningMigration.includes("(select auth.uid()) = user_id"));
check("La tabla Pulso no concede acceso anónimo", communityMigration.includes("revoke all on table public.nexora_community_votes from public, anon"));
check("La función SQL privilegiada anterior fue retirada", communityHardeningMigration.includes("drop function if exists public.nexora_community_pulse(text[])"));
check("La función de Comunidad valida la sesión con Supabase Auth", communityFunction.includes("verify_jwt=true") && communityFunction.includes("authClient.auth.getUser(token)") && communityFunction.includes("Authorization"));
check("La función de Comunidad limita los temas a los retos publicados", communityFunction.includes("cashflow-priority") && communityFunction.includes("finance-habit") && communityFunction.includes("promptIds.length > 2"));
check("La función de Comunidad devuelve únicamente resultados agregados", communityFunction.includes("vote_count") && communityFunction.includes("total_votes") && communityFunction.includes("select(\"prompt_id,choice_key\")") && !communityFunction.includes("holder_name"));
check("Los resultados de Pulso requieren un mínimo de tres respuestas", communityFunction.includes("if (totalVotes < 3) continue;"));
check("La función de Comunidad usa CORS limitado al origen oficial", communityFunction.includes("https://laraangeles427-debug.github.io") && !communityFunction.includes('"Access-Control-Allow-Origin": "*"'));
check("La función de Comunidad exige una sesión autenticada y usa la clave privada solo en servidor", communityFunction.includes("SUPABASE_SERVICE_ROLE_KEY") && communityFunction.includes("auth.getUser(token)") && !html.includes("SUPABASE_SERVICE_ROLE_KEY"));
check("La participación exige el aviso de privacidad v3 vigente", communityFunction.includes('eq("policy_version", "2026-12-05-v3")') && communityHardeningMigration.includes("policy_version = '2026-12-05-v3'"));
check("La interfaz de Comunidad ofrece dos retos colaborativos con opciones cerradas", html.includes("cashflow-priority") && html.includes("finance-habit") && html.includes("nxPulseCards"));
check("Cada participante puede cambiar su voto y consultar el pulso agregado", html.includes('upsert({user_id:user.id,prompt_id:promptId,choice_key:choiceKey') && html.includes('functions.invoke("nexora-community-pulse"') && html.includes("los resultados aparecen cuando hay al menos tres participantes por tema"));
check("NEXORA conserva la mesa de ideas como borrador privado local", html.includes("nexora_community_draft_v1") && html.includes("Tu mesa personal de ideas") && html.includes("los votos individuales no se muestran"));
check("La integración de Comunidad fuerza una versión reciente del shell PWA", Number(sw.match(/nexora-shell-v(\d+)/)?.[1] || 0) >= 61);
check("NEXORA 360 está integrada en la navegación y en el enrutador", html.includes('data-view="nexora360"') && html.includes('id="view-nexora360"') && html.includes('"nexora360"'));
check("El laboratorio calcula ingresos, costos, punto de equilibrio y resultado", html.includes("function calculate()") && html.includes("price*units") && html.includes("Math.ceil(fixed/(price-variable))"));
check("El Student OS guarda tareas locales y permite completarlas", html.includes("nexora360_tasks_v1") && html.includes("nx360TaskForm") && html.includes("tasksRender"));
check("El pasaporte distingue evidencias locales de certificados oficiales", html.includes("nexora360_evidence_v1") && html.includes("no es un certificado oficial") && html.includes("ni se sincroniza entre dispositivos"));
check("El mapa de oportunidades enlaza a recursos institucionales de Ecuador", html.includes("bce.fin.ec/economiatricolor") && html.includes("sri.gob.ec/educacion-civico-tributaria") && html.includes("educacionfinanciera.superbancos.gob.ec"));
check("El selector de idioma declara el alcance de la traducción de NEXORA 360", html.includes('id="nxLanguageSelect"') && html.includes('value="en"') && html.includes("nexora360_language") && readme.includes("currículo y el resto de las secciones existentes permanecen en español"));


check("NEXORA Conecta incluye feed global, publicación, comentarios y valoración", html.includes('id="nxGlobalFeed"') && html.includes('id="nxFeedPostForm"') && html.includes('id="nxRatingForm"') && html.includes('nx-feed-comment-form'));
check("El feed inicia con contenido editorial y protege las tablas mediante RLS y privilegios mínimos", communityFeedMigration.includes("'Equipo NEXORA'") && communityFeedMigration.includes("enable row level security") && communityFeedMigration.includes("revoke all on table public.nexora_global_posts from public, anon, authenticated"));
check("Las publicaciones y comentarios de estudiantes esperan moderación antes de mostrarse", communityFeedFunction.includes('status: "pending"') && communityFeedFunction.includes('eq("status", "published")') && html.includes("pasan por revisión antes de hacerse visibles"));
check("NEXORA Conecta exige sesión, consentimiento vigente y confirmación de autorización", communityFeedFunction.includes('auth.getUser(token)') && communityFeedFunction.includes('eq("policy_version", "2026-12-05-v3")') && communityFeedFunction.includes('eq("age_authorization_confirmed", true)'));
check("La comunidad bloquea datos de contacto y aplica límites de participación", communityFeedFunction.includes("containsContactDetails") && communityFeedFunction.includes("rateLimit") && communityFeedFunction.includes('"reporter_id"'));
check("Los reportes permiten señalar spam, datos personales, acoso y contenido inapropiado", communityFeedFunction.includes("reportReasons") && communityFeedFunction.includes("nexora_global_reports") && html.includes('id="nxFeedReportDialog"'));
check("La valoración permite una puntuación por cuenta y calcula un promedio agregado", communityFeedMigration.includes("user_id uuid primary key") && communityFeedFunction.includes('onConflict: "user_id"') && communityFeedFunction.includes("ratingSummary"));
check("La eliminación de una cuenta elimina sus publicaciones y comentarios asociados", communityCleanupMigration.includes("on delete cascade") && communityFeedMigration.includes("on delete cascade"));
check("El navegador no contiene claves privadas ni acceso directo a tablas de moderación", !html.includes("SUPABASE_SERVICE_ROLE_KEY") && !html.includes("nexora_global_reports"));
check("La clasificación repite la consulta si se pulsa actualizar durante una carga", html.includes("refreshQueued=true") && html.includes("setTimeout(loadRanking,0)"));
check("NEXORA Pulso repite la consulta si se solicita actualizar durante una carga", html.includes("La actualización está en curso") && html.includes("setTimeout(load,0)"));
check("El feed global repite la consulta si se solicita actualizar durante una carga", html.includes("El feed se está actualizando") && html.includes("setTimeout(load,0)"));
check("NEXORA Juega tiene acceso visible desde el menú y la guía", html.includes('data-view="play">NEXORA Juega') && html.includes('data-go="play">'));
check("La exploración de las cinco áreas está disponible antes del registro", !html.includes('if(["explorar","historia","nexora"].includes(name)') && html.includes("Puedes explorar las cinco áreas sin registrarte"));
check("El menú ofrece acceso directo para iniciar sesión o crear una cuenta", html.includes('<button data-view="cuenta">Ingresar / Crear cuenta</button>'));
check("El menú móvil permite desplazamiento vertical en pantallas pequeñas", html.includes("max-height:calc(100dvh - 84px)") && html.includes("overflow-y:auto") && html.includes("-webkit-overflow-scrolling:touch") && html.includes("touch-action:pan-y") && html.includes(".menu-toggle:focus-visible"));
check("El menú muestra las secciones de exploración, práctica, experiencias y recursos", ['data-view="explorar"','data-view="tecnologia"','data-view="inclusion"','data-view="historia"','data-view="nexora"','data-view="nexora360"','data-view="privacidad"'].every(item => html.includes(item)) && html.includes("PRÁCTICA Y EXPERIENCIAS") && html.includes("HERRAMIENTAS"));
check("NEXORA 360 valida los cuatro campos y exige unidades enteras", ["nx360Price","nx360Units","nx360Variable","nx360Fixed"].every(id => { const start=html.indexOf('id="'+id+'"'); const end=html.indexOf(">",start); return start>=0 && html.slice(start,end).includes("required"); }) && html.includes("fields.find(input=>!input.value.trim()||!input.checkValidity())") && html.includes('id="nx360Units" type="number" min="0" step="1" value="80" required'));
check("NEXORA 360 bloquea resultados numéricos fuera de rango", html.includes("! [revenue,totalVariable,totalCost,profit,breakEven].every(Number.isFinite)") || html.includes("![revenue,totalVariable,totalCost,profit,breakEven].every(Number.isFinite)"));
check("NEXORA Juega integra cinco mundos y 25 retos progresivos", ["finanzas","contabilidad","tributacion","tecnologia","inclusion"].every(key => games.includes('key:"'+key+'"')) && (games.match(/type:"(?:cards|quiz|word|simulator|classify|decision)"/g)||[]).length >= 25);
check("NEXORA Juega ofrece cartas, adivinanzas, sopa de letras, clasificación y simuladores", ["renderCards","renderQuiz","renderWord","renderClassify","renderSimulator"].every(name => games.includes("function "+name)) && games.includes("Sopa de letras") && games.toLowerCase().includes("mayorización"));
check("NEXORA Juega conserva progreso por mundo y desbloquea niveles en orden", games.includes("nexora_juega_progress_v1") && games.includes("function isOpen(area,i)") && games.includes("completed(area.key).includes(i-1)") && games.includes("state.done[activeArea.key]"));
check("NEXORA Juega incluye ejercicios contables de nómina, libro diario, mayor y arqueo", ["Libro diario","Mayorización","libro mayor","nómina didáctica","arqueo de caja"].every(term => games.toLowerCase().includes(term.toLowerCase())));
check("NEXORA Juega explica que los cálculos tributarios y laborales son didácticos", games.includes("es didáctico") && games.includes("no determina por sí solo el tratamiento tributario") && games.includes("no es una liquidación laboral oficial"));
check("Los recursos de NEXORA Juega están enlazados y precargados en la PWA", html.includes("nexora-juega.css") && html.includes("nexora-juega.js") && sw.includes("nexora-juega.css") && sw.includes("nexora-juega.js") && Number(sw.match(/nexora-shell-v(\d+)/)?.[1] || 0) >= 65);
check("NEXORA Juega dispone de estilos móviles y foco visible", gamesCss.includes("@media(max-width:480px)") && gamesCss.includes(":focus-visible"));
try { new vm.Script(games, { filename: "nexora-juega.js" }); check("Sintaxis del motor NEXORA Juega", true); } catch (error) { check("Sintaxis del motor NEXORA Juega", false, error.message); }
check("Los retos de clasificación no permiten avanzar con una respuesta incorrecta", games.includes('if(ok){state.xp+=10;const next=') && games.includes('Intentar de nuevo ↻') && !games.includes('if(!p.querySelector(".nxj-primary"))p.append(next)'));
check("La sopa de letras valida continuidad y dirección horizontal o vertical", games.includes("adjacent=Math.abs(dr)+Math.abs(dc)===1") && games.includes("wordState.direction") && games.includes("dr!==wordState.direction.dr||dc!==wordState.direction.dc"));
check("Los simuladores exigen números válidos dentro de los límites antes de calcular", games.includes("input.required=true") && games.includes("!Number.isFinite(value)||!input.checkValidity()") && games.includes("raw===\"\""));
check("La corrección de NEXORA Juega renueva la caché PWA", Number(sw.match(/nexora-shell-v(\d+)/)?.[1] || 0) >= 67);
check("NEXORA Conecta y la experiencia global fuerzan la actualización del shell PWA reciente", Number(sw.match(/nexora-shell-v(\d+)/)?.[1] || 0) >= 64);


check("El selector ofrece español, inglés, portugués y francés", html.includes('value="es">Español') && html.includes('value="en">English') && html.includes('value="pt">Português') && html.includes('value="fr">Français'));
check("La capa de idiomas traduce interfaz, atributos y contenidos NEXORA 360", i18n.includes("MutationObserver") && i18n.includes("placeholder") && i18n.includes("data-nx-i18n") && i18n.includes("fr"));
check("La preferencia de idioma se conserva entre visitas", i18n.includes('localStorage.getItem("nexora360_language")') && i18n.includes('localStorage.setItem("nexora360_language",l)'));
check("La lectura guiada anuncia controles enfocados y resultados de acciones", html.includes('id="voiceGuidedReadToggle"') && accessibility.includes("focusin") && accessibility.includes("aria-label"));
check("La conversación Realtime configura entrada y respuesta de voz en español", server.includes('language: "es"') && server.includes('output: { voice: "marin" }') && server.includes("español natural") && voice.includes("RTCPeerConnection"));
check("La interfaz muestra errores reales cuando la IA no está disponible", html.includes("if(data?.error)throw new Error(data.error)") && html.includes("El servidor de NEXORA está tardando"));
check("Los recursos de idioma y accesibilidad están en la caché PWA reciente", sw.includes("nexora-i18n.js") && sw.includes("nexora-accessibility.js") && Number(sw.match(/nexora-shell-v(\d+)/)?.[1] || 0) >= 64);
check("La sección de accesibilidad y su panel de voz conservan estructura HTML", html.includes('<section class="nx-access-studio"') && html.includes('id="voicePanel"') && html.indexOf("</main>") < html.indexOf('id="voicePanel"') && html.includes("</style>"));

check("El selector de idioma también está disponible en el aula, clase de muestra y verificador", [classroom,sampleLesson,certificateVerifier].every(page => page.includes('id="nxLanguageSelect"') && page.includes('value="pt">Português') && page.includes('value="fr">Français')));
check("Las páginas secundarias comparten lectura guiada y capa de traducción", [classroom,sampleLesson,certificateVerifier].every(page => page.includes('id="voiceGuidedReadToggle"') && page.includes('nexora-i18n.js') && page.includes('nexora-accessibility.js')));
check("El cambio de idioma puede regresar a español desde cualquier idioma", i18n.includes("reverse.es=reverse.es||{}") && i18n.includes('l==="es"?source'));
check("La capa multilingüe traduce los resultados del simulador y el contador de tareas", i18n.includes("REVISA LOS DATOS") && i18n.includes("RESULTADO DEL ESCENARIO") && i18n.includes("activities pending"));
check("El posicionamiento principal de NEXORA se centra en comprender, aplicar y decidir", html.includes("Del conocimiento") && html.includes("a la acción.") && html.includes("COMPRENDER · APLICAR · TOMAR DECISIONES CON CRITERIO"));


try { new vm.Script(accessibility, { filename: "nexora-accessibility.js" }); check("Sintaxis nexora-accessibility.js", true); } catch (error) { check("Sintaxis nexora-accessibility.js", false, error.message); }
check("Acceso por teclado al asistente con atajo anunciado", html.includes('aria-keyshortcuts="Alt+Shift+N"') && accessibility.includes('event.altKey&&event.shiftKey&&String(event.key).toLowerCase()==="n"') && accessibility.includes("voiceToggle.click()"));
check("El atajo no captura escritura ni activa automáticamente el micrófono", accessibility.includes("isEditing(event.target)") && accessibility.includes("voiceModeToggle.focus()") && !accessibility.includes("voiceModeToggle.click()"));

try { new vm.Script(professionalTools, { filename: "nexora-360-professional-tools.js" }); check("Sintaxis del módulo de herramientas profesionales NEXORA 360", true); } catch (error) { check("Sintaxis del módulo de herramientas profesionales NEXORA 360", false, error.message); }
check("NEXORA 360 integra libro diario, resumen del mayor y asientos balanceados", html.includes("nexora-360-professional-tools.js") && professionalTools.includes("Libro diario y mayor") && professionalTools.includes("debitAccount") && professionalTools.includes("creditAccount") && professionalTools.includes("Diferencia:"));
check("NEXORA 360 incluye constructor de plan de negocio con punto de equilibrio", professionalTools.includes("Constructor de plan de negocio") && professionalTools.includes("Propuesta de valor") && professionalTools.includes("breakEven"));
check("NEXORA 360 incluye Kardex con entradas, salidas y promedio ponderado móvil", professionalTools.includes("Kardex de inventario") && professionalTools.includes('kardex=card("09","ORGANIZACIÓN","Kardex de inventario"') && professionalTools.includes("kardex-products") && professionalTools.includes("kardex-movements") && professionalTools.includes("averageCost") && professionalTools.includes("existencias suficientes"));
check("NEXORA 360 ya no integra el tablero Kanban sustituido por Kardex", !professionalTools.includes("Tarjetas Kanban") && !professionalTools.includes("renderKanban") && professionalTools.includes("Tarjeta Kardex"));
check("NEXORA 360 incluye límite personal mensual y alertas del 80 y 100 por ciento", professionalTools.includes("Mi límite personal") && professionalTools.includes("pct>=80") && professionalTools.includes("pct>=100"));
check("Las herramientas usan almacenamiento local aislado por cuenta y avisan sus límites", professionalTools.includes("nexora360-professional-v1:") && professionalTools.includes("NEXORA_AUTH_STATE?.user?.id") && professionalTools.includes("se guardan en este dispositivo") && professionalTools.includes("No se conecta a cuentas bancarias"));
check("Los datos locales cambian de espacio al confirmar o cerrar sesión sin migrar datos de invitado", professionalTools.includes("addEventListener(\"nexora:auth-ready\"") && professionalTools.includes("nextPrefix === prefix") && professionalTools.includes("prefix = nextPrefix"));
check("Las herramientas nuevas usan etiquetas, estados accesibles y foco visible", professionalTools.includes('setAttribute("aria-live", "polite")') && professionalTools.includes('setAttribute("aria-label"') && professionalToolsCss.includes(":focus-visible"));
check("La documentación declara los límites locales y didácticos de las herramientas", professionalToolsDoc.toLowerCase().includes("no se sincronizan entre dispositivos") && professionalToolsDoc.toLowerCase().includes("no se conecta a bancos") && professionalToolsDoc.toLowerCase().includes("no constituye una certificación wcag"));
check("La caché PWA incluye el módulo nuevo y renueva su versión", sw.includes("nexora-360-professional-tools.js") && sw.includes("nexora-360-professional-tools.css") && Number(sw.match(/nexora-shell-v(\d+)/)?.[1] || 0) >= 71);

check("Community feed tables have supporting foreign-key indexes", ["nexora_global_comments_user_id_idx","nexora_global_posts_user_id_idx","nexora_global_reports_comment_id_idx","nexora_global_reports_post_id_idx","nexora_global_reports_reporter_id_idx"].every(name=>communityIndexesMigration.includes(name)));


check("El caso aplicado no se adelanta a la práctica guiada; la secuencia queda clase, práctica, reto y evaluación", !html.includes('<h4>3. Caso aplicado</h4>') && html.includes('updateLearningFlowSteps(3)') && html.includes('updateLearningFlowSteps(4)') && html.includes('El reto aplicado no se pudo cargar'));
check("El reto aplicado nunca se da por completado automáticamente si falta su contenido", html.includes('if(challenge.childElementCount===0){practicalPassed=false;') && html.includes('El reto aplicado no se pudo cargar') && !html.includes('if(challenge.childElementCount===0){practicalPassed=true;'));
check("Cada clase genera un reto de respaldo cuando no existe uno específico", html.includes('const data=(practicalChallenges[selected]&&practicalChallenges[selected][level])||{') && html.includes('title:"Reto aplicado · "+(lesson?.title||"Decisión práctica")'));
check("El reto solo habilita la evaluación tras seleccionar la respuesta correcta y muestra un acceso visible", html.includes('if(correct){') && html.includes('practicalPassed=true;updateLearningFlowSteps(4);') && html.includes('✓ Clase completada · ✓ Práctica completada · ✓ Reto práctico completado') && html.includes('launchExam.textContent="📝 Iniciar evaluación de nivel →"') && html.includes('examButton.disabled=false;examButton.hidden=false;') && html.includes('if(nexoraExamMode!=="integrative"&&(!lessonCompleted||!practicePassed||!practicalPassed))'));
check("El reto aplicado se reconstruye al abrir cada clase y reinicia su estado visual", html.includes('mount.replaceChildren();') && html.includes('renderPracticalChallenge(selected,level);') && html.includes('practicalPassed=false;'));


check("NEXO reconoce y enruta todas las secciones reales de NEXORA", ["perfil","evaluaciones","laboratorio","comunidad","play","nexora360","cuenta","tecnologia","inclusion"].every(target => voice.includes(target) && server.includes('"'+target+'"')));
check("NEXO interpreta las cinco áreas y distingue aulas de páginas dedicadas", ["finanzas","contabilidad","tributacion"].every(area => voice.includes(area + ':')) && voice.includes('tecnologia: "tecnologia"') && voice.includes('inclusion: "inclusion"') && server.includes("para Tecnología Educativa e Inclusión Digital abre sus páginas dedicadas"));
check("NEXO solo inicia evaluaciones cuando la clase habilita el examen", voice.includes('target === "evaluaciones"') && voice.includes('examButton && !examButton.hidden && !examButton.disabled') && voice.includes("completar la explicación, la práctica con al menos 70 % y el reto aplicado"));
check("NEXO espera confirmación de apertura del examen antes de afirmar que está abierto", voice.includes("await new Promise(resolve") && voice.includes("observer.observe(examPanel"));

const failed = checks.filter((item) => !item.ok);
for (const item of checks) {
  console.log((item.ok ? "PASS" : "FAIL") + " · " + item.name + (item.detail ? " — " + item.detail : ""));
}
console.log("\nResultado: " + (checks.length - failed.length) + "/" + checks.length + " comprobaciones estáticas correctas.");
if (failed.length) process.exitCode = 1;
