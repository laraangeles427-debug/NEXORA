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

const checks = [];
const check = (name, ok, detail = "") => checks.push({ name, ok: Boolean(ok), detail });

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

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
const duplicates = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
check("Identificadores HTML únicos", duplicates.length === 0, duplicates.join(", "));

const views = [...html.matchAll(/id=["']view-([^"']+)["']/g)].map((m) => m[1]);
const targets = [...html.matchAll(/data-view=["']([^"']+)["']/g)].map((m) => m[1]);
const missing = [...new Set(targets.filter((target) => !views.includes(target)))];
check("Destinos de navegación existentes", missing.length === 0, missing.join(", "));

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
check("Certificado verificado por servidor", html.includes("window.NEXORA_DOWNLOAD_LEVEL_CERTIFICATE=async") && html.includes("window.NEXORA_DOWNLOAD_ROUTE_CERTIFICATE=async") && html.includes('action:"progress"'));
check("Sin emisión de certificados basada solo en almacenamiento local", html.split("certificateDocument({").length - 1 === 3);
check("Diseño móvil incluido", html.includes('id="nexora-mobile-quality"') && html.includes(".toolbar button{width:44px;height:44px}"));
check("Sin mensajes de ruta en preparación", !html.includes("recorrido de aula en preparación"));
check("Documentación curricular actual", curriculum.includes("100 niveles") && !/75 niveles|600 preguntas/i.test(curriculum));
check("README sin cifras curriculares antiguas", !/75 niveles|600 preguntas|arquitectura-curricular-75/i.test(readme));
check("Service worker con caché versionada", /nexora-shell-v[0-9]+/.test(sw));

const failed = checks.filter((item) => !item.ok);
for (const item of checks) {
  console.log((item.ok ? "PASS" : "FAIL") + " · " + item.name + (item.detail ? " — " + item.detail : ""));
}
console.log("\nResultado: " + (checks.length - failed.length) + "/" + checks.length + " comprobaciones estáticas correctas.");
if (failed.length) process.exitCode = 1;
