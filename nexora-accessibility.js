/* NEXORA Accessible Controls: spoken labels and a predictable keyboard shortcut. */
(()=>{"use strict";const toggle=document.getElementById("voiceGuidedReadToggle");if(!toggle)return;const key="nexora-guided-control-reading";let enabled=false;try{enabled=localStorage.getItem(key)==="on"}catch(_){}
const locale=()=>({es:"es-EC",en:"en-US",pt:"pt-BR",fr:"fr-FR"}[document.documentElement.lang]||"es-EC");
function say(text){try{if(localStorage.getItem("nexora-voice-mode")==="on")return}catch(_){}if(!enabled||!text||!("speechSynthesis"in window)||!window.SpeechSynthesisUtterance)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(text).slice(0,260));u.lang=locale();u.rate=.96;const v=window.speechSynthesis.getVoices().find(x=>x.lang.toLowerCase().startsWith(u.lang.slice(0,2)));if(v)u.voice=v;window.speechSynthesis.speak(u);}
function label(el){if(!el)return"";const a=el.getAttribute("aria-label");if(a)return a;const ids=el.getAttribute("aria-labelledby");if(ids){const t=ids.split(/\s+/).map(id=>document.getElementById(id)?.textContent||"").join(" ").trim();if(t)return t;}if(el.labels?.length){const t=[...el.labels].map(x=>x.textContent.trim()).join(". ");if(t)return t;}return(el.getAttribute("title")||el.innerText||el.value||el.getAttribute("placeholder")||el.tagName||"Control").replace(/\s+/g," ").trim();}
function update(){toggle.setAttribute("aria-pressed",String(enabled));toggle.textContent=enabled?"Desactivar lectura guiada de controles":"Activar lectura guiada de controles";const s=document.getElementById("voiceModeStatus");if(s)s.textContent=enabled?"Lectura guiada activada. Al enfocar un botón, enlace o campo, NEXORA leerá su nombre.":"Lectura guiada desactivada.";}
toggle.addEventListener("click",()=>{enabled=!enabled;try{localStorage.setItem(key,enabled?"on":"off")}catch(_){}update();if(enabled)say("Lectura guiada activada. Al moverte por los controles, escucharás su nombre.");else if("speechSynthesis"in window)window.speechSynthesis.cancel();});
document.addEventListener("focusin",e=>{const el=e.target?.closest?.("button,a,input,select,textarea,[role=button],[tabindex]:not([tabindex='-1'])");if(!el||el.disabled||el.getAttribute("aria-hidden")==="true"||el.closest("[hidden]"))return;say(label(el));});
document.addEventListener("click",e=>{const el=e.target?.closest?.("button,a,[role=button]");if(!el||el.disabled)return;const name=label(el);window.setTimeout(()=>{const live=el.closest(".view")?.querySelector('[role="status"]:not([hidden])');const feedback=live?.textContent?.trim();say(feedback&&feedback.length<240?feedback:name+" · Activado.");},350);});

/* Acceso rápido y explícito al asistente. No se captura cualquier tecla ni se activa el micrófono sin permiso. */
const voiceToggle=document.getElementById("voiceToggle");
const voicePanel=document.getElementById("voicePanel");
const voiceModeToggle=document.getElementById("voiceModeToggle");
function isEditing(target){return !!target?.closest?.('input,textarea,select,[contenteditable="true"],[role="textbox"]');}
document.addEventListener("keydown",event=>{
  if(event.defaultPrevented||event.repeat||event.isComposing||isEditing(event.target))return;
  if(!(event.altKey&&event.shiftKey&&String(event.key).toLowerCase()==="n"))return;
  event.preventDefault();
  if(!voiceToggle||!voicePanel)return;
  if(voicePanel.hidden)voiceToggle.click();
  window.requestAnimationFrame(()=>{
    if(voiceModeToggle)voiceModeToggle.focus();
    const status=document.getElementById("voiceStatus");
    if(status)status.textContent="Panel de NEXORA abierto mediante el atajo de teclado. Activa el modo de voz solo si deseas utilizar el micrófono.";
  });
});
window.addEventListener("nexora:languagechange",update);update();})();