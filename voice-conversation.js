/* NEXORA: conversación accesible continua.
   El usuario activa este modo con un gesto inicial y concede permiso al micrófono.
   La compatibilidad depende del navegador; nunca se simula una escucha si falla. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const toggle = $("voiceModeToggle");
  const listen = $("nexoraListen");
  const question = $("nexoraQuestion");
  const ask = $("nexoraAsk");
  const answer = $("nexoraAnswer");
  const status = $("voiceStatus");
  const modeStatus = $("voiceModeStatus");
  const accessModeStatus = $("voiceModeAccessStatus");
  const voiceLocale = () => ({es:"es-EC",en:"en-US",pt:"pt-BR",fr:"fr-FR"}[document.documentElement.lang] || "es-EC");
  const updateModeStatus = message => {
    if (modeStatus) modeStatus.textContent = message;
    if (accessModeStatus) accessModeStatus.textContent = message;
  };
  if (!toggle || !listen || !question || !ask || !answer || !status) return;

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let active = false, listening = false, waitingAnswer = false, recognizer = null;
  let restartTimer = null, lastQuestion = "";
  const storedOn = () => { try { return localStorage.getItem("nexora-voice-mode") === "on"; } catch (_) { return false; } };

  function pauseRecognitionForSpeech() {
    clearTimeout(restartTimer);
    const current = recognizer;
    recognizer = null;
    listening = false;
    if (current) {
      /* Desconecta todos los eventos antes de abortar: Chrome puede entregar
         un resultado final tardío al cerrar SpeechRecognition con stop(). */
      current.onresult = null;
      current.onerror = null;
      current.onend = null;
      current.onstart = null;
      try { current.abort(); } catch (_) {}
    }
  }

  function say(text, done) {
    if (active) waitingAnswer = true;
    pauseRecognitionForSpeech();
    if (!("speechSynthesis" in window) || !window.SpeechSynthesisUtterance) {
      status.textContent = "La voz no está disponible en este navegador.";
      if (done) done();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(String(text || ""));
    utterance.lang = voiceLocale();
    const matchingVoice = window.speechSynthesis.getVoices().find(voice => voice.lang.toLowerCase().startsWith(utterance.lang.slice(0,2)));
    if (matchingVoice) utterance.voice = matchingVoice;
    utterance.rate = 0.97;
    utterance.pitch = 1.02;
    utterance.onend = () => { if (active && done) done(); };
    utterance.onerror = () => { if (active && done) done(); };
    window.speechSynthesis.speak(utterance);
  }

  function speakCommand(text) {
    waitingAnswer = true;
    say(text, () => {
      waitingAnswer = false;
      status.textContent = "NEXORA está lista y te escucha.";
      listen.textContent = "🎙️ Conversación activa";
      scheduleListening(900);
    });
  }

  /* Conversación manos libres: se reactiva un único reconocedor cuando termina
     por completo la voz de NEXORA, con una pausa para evitar captar la cola del audio. */
  function scheduleListening(delay = 900) {
    clearTimeout(restartTimer);
    if (!active || waitingAnswer || !Recognition) return;
    restartTimer = setTimeout(() => {
      if (active && !waitingAnswer && !window.speechSynthesis?.speaking) startListening();
    }, delay);
  }

  function normalizeCommand(value) {
    return String(value || "").toLocaleLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  }

  function readCurrentSection() {
    const activeView = document.querySelector(".view.active");
    if (!activeView) return "No encuentro una sección abierta.";
    const heading = activeView.querySelector("h1,h2");
    const parts = [...activeView.querySelectorAll("h1,h2,h3,p")]
      .map(node => node.textContent.trim())
      .filter(Boolean);
    const controls = [...activeView.querySelectorAll("button,a,[role=button],label")]
      .filter(node => !node.hidden && node.getAttribute("aria-hidden") !== "true")
      .map(node => (node.getAttribute("aria-label") || node.textContent || "").trim())
      .filter(Boolean);
    const unique = [...new Set([...parts, ...controls])];
    const text = (heading ? heading.textContent.trim() + ". " : "") + unique.join(". ");
    return text.slice(0, 2200) || "Esta sección todavía no tiene texto para leer.";
  }

  function handleVoiceCommand(transcript) {
    const phrase = normalizeCommand(transcript);
    const routes = [
      { view: "inicio", names: ["inicio", "pagina principal", "volver al inicio", "pagina de inicio", "home", "start", "accueil", "início"] },
      { view: "explorar", names: ["explorar", "explorar nexora", "areas", "areas de aprendizaje", "explore", "explore nexora", "explorer", "explorer nexora"] },
      { view: "historia", names: ["conocer nexora", "historia", "nuestra historia", "about nexora", "about", "à propos", "notre histoire"] },
      { view: "nexora", names: ["guia nexora", "guia"] },
      { view: "aprender", names: ["aulas", "aulas virtuales", "aprender", "mis clases", "classrooms", "learn", "courses", "salas de aula", "apprendre", "cours"] },
      { view: "laboratorio", names: ["laboratorio", "laboratorios"] },
      { view: "comunidad", names: ["comunidad", "community", "comunidade", "communauté"] },
      { view: "accesibilidad", names: ["accesibilidad", "opciones de accesibilidad", "accessibility", "acessibilidade", "accessibilité"] },
      { view: "perfil", names: ["perfil", "mi perfil", "mis avances", "mi progreso"] },
      { view: "planes", names: ["planes", "modalidades"] },
      { view: "asesoria", names: ["herramientas", "asesoria", "asistente"] },
      { view: "privacidad", names: ["privacidad", "aviso de privacidad"] }
    ];
    const areas = [
      { names: ["educacion financiera", "finanzas", "financial education", "educação financeira", "éducation financière"], selector: '[data-topic-entry="finanzas"]', label: "Educación Financiera" },
      { names: ["contabilidad", "accounting", "comptabilidade", "comptabilité"], selector: '[data-topic-entry="contabilidad"]', label: "Contabilidad" },
      { names: ["tributacion", "tax education", "taxes", "tributação", "fiscalité"], selector: '[data-topic-entry="tributacion"]', label: "Tributación" },
      { names: ["tecnologia educativa", "tecnologia", "educational technology", "technology", "tecnologia educacional", "technologies éducatives"], selector: '[data-go="tecnologia"]', label: "Tecnología Educativa" },
      { names: ["inclusion digital", "inclusion", "digital inclusion", "inclusão digital", "inclusion numérique"], selector: '[data-go="inclusion"]', label: "Inclusión Digital" }
    ];
    const prefix = /^(?:por favor )?(?:quiero aprender|quiero estudiar|ensename|ensename|aprende|aprendamos|abre|abrir|ir a|ve a|muestrame|mostrar|quiero ir a|llevame a|llevame|open|go to|show me|ouvrir|aller a|abra|ir para) /;
    const explicitBack = phrase === "volver al inicio" || phrase === "regresar al inicio";
    const target = prefix.test(phrase) ? phrase.replace(prefix, "") : phrase;
    const area = areas.find(item => item.names.some(name => target === name || target.includes(name) || name.includes(target)) && target.length < 100);
    if (area) {
      const button = document.querySelector(area.selector);
      if (!button) { speakCommand("No encuentro el acceso a " + area.label + "."); return true; }
      button.click();
      status.textContent = "Abriendo " + area.label + ".";
      speakCommand("Abriendo " + area.label + ".");
      return true;
    }
    const route = routes.find(item => item.names.includes(target) || (explicitBack && item.view === "inicio"));
    if (route) {
      const button = document.querySelector('[data-view="' + route.view + '"]');
      if (!button) {
        speakCommand("Esa sección no está disponible en este momento.");
        return true;
      }
      button.click();
      status.textContent = "Abriendo " + route.names[0] + ".";
      speakCommand("Abriendo " + route.names[0] + ".");
      return true;
    }
    if (["leer seccion", "leer esta seccion", "leer pantalla", "lee la pagina", "read section", "read this page", "lire la section", "ler secao"].includes(phrase)) {
      speakCommand(readCurrentSection());
      return true;
    }
    if (["repetir", "repite", "repetir respuesta"].includes(phrase)) {
      const previous = answer.textContent.trim();
      speakCommand(previous && !/preparando tu respuesta/i.test(previous) ? previous : readCurrentSection());
      return true;
    }
    if (["ayuda", "que puedo decir", "comandos"].includes(phrase)) {
      speakCommand("Puedes decir: abrir inicio, abrir explorar, abrir aulas, abrir laboratorio, abrir perfil, abrir accesibilidad, abrir planes, o leer sección.");
      return true;
    }
    if (["detener conversacion", "apagar microfono", "cerrar microfono", "stop conversation", "turn off microphone", "arrêter la conversation", "parar conversa"].includes(phrase)) {
      stopListening();
      status.textContent = "Micrófono apagado.";
      updateModeStatus("Modo de voz desactivado. Puedes seguir utilizando NEXORA con teclado, lector de pantalla o texto.");
      say("He apagado el micrófono.");
      return true;
    }
    return false;
  }

  function startListening() {
    if (!active || waitingAnswer || listening || !Recognition || window.speechSynthesis?.speaking) return;
    try {
      recognizer = new Recognition();
      recognizer.lang = voiceLocale();
      recognizer.continuous = false;
      recognizer.interimResults = false;
      recognizer.maxAlternatives = 1;
      recognizer.onstart = () => {
        listening = true;
        status.textContent = "NEXORA te escucha. Puedes hablar.";
        listen.textContent = "🎙️ Conversación activa";
        listen.setAttribute("aria-pressed", "true");
      };
      recognizer.onresult = event => {
        /* Ignora cualquier evento tardío o recibido mientras NEXORA está hablando. */
        if (!active || waitingAnswer || window.speechSynthesis?.speaking) return;
        const transcript = (event.results?.[0]?.[0]?.transcript || "").trim();
        if (!transcript) return;
        waitingAnswer = true;
        pauseRecognitionForSpeech();
        if (handleVoiceCommand(transcript)) return;
        lastQuestion = transcript;
        question.value = transcript;
        status.textContent = "Te escuché. Estoy preparando la respuesta.";
        ask.click();
      };
      const thisRecognizer = recognizer;
      recognizer.onerror = event => {
        if (recognizer !== thisRecognizer) return;
        listening = false;
        if (!active || waitingAnswer) return;
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          active = false;
          status.textContent = "No tengo permiso para usar el micrófono. Autorízalo en el navegador y vuelve a activar el modo de conversación.";
          listen.textContent = "🎙️ Iniciar conversación por voz";
          listen.setAttribute("aria-pressed", "false");
        } else if (event.error !== "aborted" && event.error !== "no-speech") {
          status.textContent = "No te escuché con claridad. Puedes volver a hablar; sigo aquí.";
          if (event.error === "network") scheduleListening(1200);
        }
      };
      recognizer.onend = () => {
        if (recognizer !== thisRecognizer) return;
        listening = false;
        recognizer = null;
        if (active && !waitingAnswer && !window.speechSynthesis?.speaking) scheduleListening();
      };
      recognizer.start();
    } catch (_) {
      listening = false;
      status.textContent = "No se pudo iniciar el micrófono. Comprueba el permiso del navegador.";
    }
  }

  function stopListening() {
    clearTimeout(restartTimer);
    active = false;
    listening = false;
    if (recognizer) {
      try { recognizer.onend = null; recognizer.stop(); } catch (_) {}
    }
    recognizer = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    listen.textContent = "🎙️ Iniciar conversación por voz";
    listen.setAttribute("aria-pressed", "false");
  }

  function startConversation() {
    if (!Recognition) {
      active = false;
      status.textContent = "Este navegador no admite reconocimiento de voz. Prueba Chrome actualizado o usa el dictado del dispositivo.";
      updateModeStatus(status.textContent);
      say(status.textContent);
      return;
    }
    active = true;
    waitingAnswer = false;
    status.textContent = "Activando NEXORA. El micrófono se iniciará automáticamente al terminar la bienvenida.";
    const welcome = {es:"Hola, soy NEXORA. El modo de conversación está activado. Puedes hablar cuando termine la bienvenida; después te escucharé automáticamente.",en:"Hello, I am NEXORA. Voice conversation is on. Ask your question after the tone.",pt:"Olá, sou a NEXORA. A conversa por voz está ativada. Faça sua pergunta após o sinal.",fr:"Bonjour, je suis NEXORA. La conversation vocale est activée. Posez votre question après le signal."}[document.documentElement.lang] || "Hola, soy NEXORA. El modo de conversación está activado.";
    listen.textContent = "🎙️ Hablar";
    say(welcome, () => {
      waitingAnswer = false;
      status.textContent = "Bienvenida terminada. NEXORA ya te escucha.";
      listen.textContent = "🎙️ Conversación activa";
      scheduleListening(700);
    });
  }

  /* El botón inicia o detiene el modo de conversación manos libres. */
  listen.addEventListener("click", event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!active) {
      startConversation();
      return;
    }
    if (waitingAnswer) {
      status.textContent = "NEXORA está terminando su respuesta.";
      return;
    }
    if (listening) {
      stopListening();
      status.textContent = "Conversación pausada.";
      return;
    }
    startListening();
  }, true);

  /* Un único gesto activa el modo accesible y da inicio al micrófono. */
  toggle.addEventListener("click", event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (storedOn()) {
      try { localStorage.setItem("nexora-voice-mode", "off"); } catch (_) {}
      stopListening();
      toggle.textContent = "Activar modo de voz";
      toggle.setAttribute("aria-pressed", "false");
      status.textContent = "Modo de voz desactivado.";
      say("Modo de voz desactivado.");
    } else {
      try { localStorage.setItem("nexora-voice-mode", "on"); } catch (_) {}
      toggle.textContent = "Desactivar modo de voz";
      toggle.setAttribute("aria-pressed", "true");
      updateModeStatus("Modo de conversación activado. NEXORA te escuchará automáticamente después de la bienvenida y de cada respuesta.");
      const panel = $("voicePanel");
      if (panel) panel.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      startConversation();
    }
  }, true);

  /* La interfaz avisa directamente cuando llega la respuesta; no se sondea cada medio segundo. */
  window.NEXORA_VOICE_ANSWER = function(text) {
    if (!active) return;
    waitingAnswer = true;
    pauseRecognitionForSpeech();
    const clean = cleanForSpeech(text);
    status.textContent = "NEXORA está respondiendo. Te escuchará cuando termine.";
    say(clean, () => {
      waitingAnswer = false;
      status.textContent = "Respuesta terminada. NEXORA vuelve a escucharte.";
      listen.textContent = "🎙️ Conversación activa";
      scheduleListening(900);
    });
  };
  ask.addEventListener("click", () => {
    if (!active) return;
    waitingAnswer = true;
    status.textContent = "Te escuché. Estoy preparando mi respuesta.";
  });



  /* NEXORA_ACCESS_KEY_F_V2: acceso por teclado y activación desde controles, sin interferir con formularios. */
  function cleanForSpeech(value) {
    return String(value || "")
      .replace(/\*\*(.*?)\*\*/gs, "$1")
      .replace(/__(.*?)__/gs, "$1")
      .replace(/\*(.*?)\*/gs, "$1")
      .replace(/_(.*?)_/gs, "$1")
      .replace(/^#{1,6}\s*/gm, "")
      .replace(/\[(.*?)\]\((.*?)\)/g, "$1")
      .replace(/!\[(.*?)\]\((.*?)\)/g, "$1")
      .replace(/<[^>]*>/g, " ")
      .replace(/https?:\/\/\S+/g, " enlace")
      .replace(/[\*_~`#>|]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  const originalSay = say;
  say = function(text, done) {
    originalSay(cleanForSpeech(text), done);
  };

  document.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    const target = event.target;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    if (event.key === "Escape") {
      if (active) {
        event.preventDefault();
        stopListening();
        status.textContent = "Conversación detenida.";
        say("He detenido la conversación. Pulsa F cuando quieras volver a hablar conmigo.");
      }
      return;
    }
    if (event.key.toLowerCase() !== "f" || event.shiftKey) return;
    event.preventDefault();
    if (!active) {
      const panel = $("voicePanel");
      if (panel) panel.hidden = false;
      if (toggle) {
        try { localStorage.setItem("nexora-voice-mode", "on"); } catch (_) {}
        toggle.textContent = "Desactivar modo de voz";
        toggle.setAttribute("aria-pressed", "true");
        toggle.setAttribute("aria-expanded", "true");
      }
      updateModeStatus("Atajo de teclado activado. NEXORA está iniciando la conversación por voz.");
      startConversation();
    } else {
      status.textContent = "NEXORA está lista para escucharte.";
      if (!waitingAnswer && !listening) startListening();
    }
  }, true);

  /* La navegación normal no reinicia la escucha ni crea reconocedores adicionales. */


  if (!Recognition) {
    listen.textContent = "Micrófono no compatible";
    status.textContent = "La conversación por voz continua requiere un navegador compatible con reconocimiento de voz.";
  } else if (storedOn()) {
    toggle.textContent = "Desactivar modo de voz";
    toggle.setAttribute("aria-pressed", "true");
    status.textContent = "Modo de voz preparado. Pulsa Activar modo de voz para conceder el permiso del micrófono e iniciar la conversación.";
    updateModeStatus("Modo de voz preparado. Para comenzar, pulsa Activar modo de voz y permite el acceso al micrófono.");
  }
})();