/* NEXORA · Conversación de voz en tiempo real mediante WebRTC.
   No utiliza SpeechRecognition ni síntesis de voz del navegador para la conversación:
   el modelo recibe audio, responde con audio y admite interrupciones naturales. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const toggle = $("voiceModeToggle");
  const listen = $("nexoraListen");
  const question = $("nexoraQuestion");
  const answer = $("nexoraAnswer");
  const status = $("voiceStatus");
  const modeStatus = $("voiceModeStatus");
  const accessStatus = $("voiceModeAccessStatus");
  const audioUnlock = $("nexoraAudioUnlock");
  const pulse = $("nexoraVoicePulse");
  const API = "https://nexora-ai-server-in49.onrender.com";
  if (!toggle || !listen || !question || !answer || !status) return;

  let active = false;
  let connecting = false;
  let peer = null;
  let channel = null;
  let microphone = null;
  let remoteAudio = null;
  let latestTranscript = "";
  let latestAnswer = "";
  let welcomeAttempted = false;

  const setPulse = (state, label) => {
    if (!pulse) return;
    pulse.dataset.state = state;
    pulse.setAttribute("aria-label", label);
  };
  const setStatus = message => {
    status.textContent = message;
    if (modeStatus) modeStatus.textContent = message;
    if (accessStatus) accessStatus.textContent = message;
  };
  const setButtons = on => {
    toggle.textContent = on ? "Desactivar modo de voz" : "Activar modo de voz";
    toggle.setAttribute("aria-pressed", String(on));
    listen.textContent = on ? "■ Terminar conversación" : "🎙️ Iniciar conversación";
    listen.setAttribute("aria-pressed", String(on));
  };
  function speakWelcomeFallback() {
    if (welcomeAttempted) return;
    welcomeAttempted = true;
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const greeting = new SpeechSynthesisUtterance(
        "Hola, ¡bienvenida a NEXORA! Soy NEXO, tu compañero de aprendizaje. Estoy aquí para ayudarte a descubrir, aprender y convertir tus conocimientos en oportunidades. Inicia sesión y activa el micrófono para que podamos conversar."
      );
      greeting.lang = "es-EC";
      greeting.rate = 0.96;
      greeting.pitch = 1.04;
      const voices = window.speechSynthesis.getVoices();
      const spanish = voices.find(voice => /^es(-|_)(EC|MX|US|419)/i.test(voice.lang)) ||
        voices.find(voice => /^es(-|_)/i.test(voice.lang));
      if (spanish) greeting.voice = spanish;
      greeting.onstart = () => {
        if (audioUnlock) audioUnlock.hidden = true;
      };
      greeting.onerror = () => {
        if (audioUnlock) audioUnlock.hidden = false;
      };
      window.speechSynthesis.speak(greeting);
      if (audioUnlock) {
        audioUnlock.textContent = "Escuchar bienvenida de NEXO";
        audioUnlock.hidden = false;
      }
    } catch (_) {
      if (audioUnlock) {
        audioUnlock.textContent = "Escuchar bienvenida de NEXO";
        audioUnlock.hidden = false;
      }
    }
  }

  const send = payload => {
    if (!channel || channel.readyState !== "open") return false;
    channel.send(JSON.stringify(payload));
    return true;
  };

  function getPageContext() {
    const view = document.querySelector(".view.active");
    const viewName = view?.id?.replace(/^view-/, "") || "sin sección";
    const area = window.NEXORA_ACTIVE_LEARNING_AREA || (viewName === "tecnologia" ? "tecnologia" : viewName === "inclusion" ? "inclusion" : "");
    const areaNames = {
      finanzas: "Educación Financiera", contabilidad: "Contabilidad",
      tributacion: "Tributación", tecnologia: "Tecnología Educativa",
      inclusion: "Inclusión Digital"
    };
    const lessonPanel = $("lessonPanel");
    const lessonOpen = Boolean(lessonPanel && !lessonPanel.hidden);
    const lessonTitle = lessonOpen ? ($("lessonTitle")?.textContent || "").trim() : "";
    const lessonLabel = lessonOpen ? ($("lessonEyebrow")?.textContent || "").trim() : "";
    const sectionHeading = view?.querySelector("h1,h2,h3")?.textContent?.trim() || "";
    // Solo se envía el material didáctico abierto. Nunca se vuelca el texto
    // completo de Perfil, formularios, calificaciones o herramientas personales.
    const contentRoot = lessonOpen ? $("lessonContent") : null;
    const content = contentRoot
      ? (contentRoot.innerText || contentRoot.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 12000)
      : "";
    const signedIn = Boolean(window.NEXORA_AUTH_STATE?.user?.id);
    return [
      "CONTEXTO ACTUAL DE LA PÁGINA NEXORA (solo la sesión de esta persona):",
      "Sección visible: " + viewName + ".",
      sectionHeading ? "Título de la sección: " + sectionHeading + "." : "",
      "Cuenta iniciada: " + (signedIn ? "sí" : "no") + ".",
      "Área de aprendizaje: " + (areaNames[area] || "ninguna seleccionada") + ".",
      "Lección abierta: " + (lessonOpen ? "sí" : "no") + ".",
      lessonLabel ? "Identificación de la lección: " + lessonLabel + "." : "",
      lessonTitle ? "Título de la lección: " + lessonTitle + "." : "",
      content ? "Contenido visible actual: " + content : "",
      "Usa este contexto para responder sobre la pantalla actual. No supongas que se abrió algo distinto."
    ].filter(Boolean).join("\\n");
  }

  function readSection() {
    return getPageContext();
  }

  let lastPublishedPageContext = "";
  function publishPageContext(force = false) {
    if (!active || !channel || channel.readyState !== "open") return false;
    const context = getPageContext();
    if (!force && context === lastPublishedPageContext) return false;
    lastPublishedPageContext = context;
    return send({
      type: "conversation.item.create",
      item: {
        type: "message",
        role: "system",
        content: [{ type: "input_text", text: context }]
      }
    });
  }

  async function navigate(target, requestedLevel) {
    const normalize = value => String(value || "").toLocaleLowerCase("es").normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
    const key = normalize(target);
    const aliases = {
      "home": "inicio", "pagina principal": "inicio", "pagina de inicio": "inicio",
      "explorar nexora": "explorar", "explorar areas": "explorar", "cinco areas": "explorar",
      "educacion financiera": "finanzas", "educacion financiera aula": "finanzas", "finanzas": "finanzas",
      "financiera": "finanzas", "aula de finanzas": "finanzas",
      "contable": "contabilidad", "area contable": "contabilidad", "parte contable": "contabilidad",
      "aula de contabilidad": "contabilidad", "contabilidad": "contabilidad",
      "tributario": "tributacion", "tributaria": "tributacion", "aula de tributacion": "tributacion",
      "tecnologia educativa": "tecnologia", "aula de tecnologia": "tecnologia",
      "inclusion digital": "inclusion", "aula de inclusion digital": "inclusion",
      "mi perfil": "perfil", "mi progreso": "perfil", "perfil personal": "perfil",
      "nexora lab": "laboratorio", "lab": "laboratorio", "laboratorio nexora": "laboratorio",
      "evaluacion": "evaluaciones", "evaluacion de nivel": "evaluaciones", "evaluaciones": "evaluaciones",
      "examen": "evaluaciones", "examen de nivel": "evaluaciones", "examen integrador": "evaluaciones",
      "simulacro": "evaluaciones", "simulacros": "evaluaciones",
      "aulas virtuales": "aulas", "entrar a las aulas": "aulas",
      "guia nexora": "guia", "espacios nexora": "guia",
      "herramientas practicas": "herramientas", "asesoria": "herramientas",
      "herramientas de accesibilidad": "accesibilidad", "nexora access": "accesibilidad",
      "acceso": "accesibilidad", "access": "accesibilidad", "disponibilidad": "accesibilidad",
      "iniciar sesion": "cuenta", "registrarme": "cuenta", "disponibilidad": "accesibilidad", "access": "accesibilidad", "acceso": "accesibilidad",
      "nexora juega": "play", "juegos": "play", "nexora 360": "nexora360",
      "nuestra historia": "historia", "conocer nexora": "historia"
    };
    target = aliases[key] || key;
    const areaLabels = {
      finanzas: "Educación Financiera",
      contabilidad: "Contabilidad",
      tributacion: "Tributación"
    };

    if (target === "evaluaciones") {
      const lessonPanel = $("lessonPanel");
      const examPanel = $("levelExamPanel");
      const examButton = $("startLevelExam");
      if (lessonPanel && !lessonPanel.hidden) {
        if (examPanel && !examPanel.hidden) {
          examPanel.scrollIntoView({ behavior: "smooth", block: "start" });
          return { ok: true, message: "La evaluación de esta clase ya está abierta." };
        }
        if (examButton && !examButton.hidden && !examButton.disabled) {
          examButton.click();
          const opened = await new Promise(resolve => {
            if (examPanel && !examPanel.hidden) return resolve(true);
            const observer = new MutationObserver(() => {
              if (examPanel && !examPanel.hidden) { observer.disconnect(); clearTimeout(timeout); resolve(true); }
            });
            if (examPanel) observer.observe(examPanel, { attributes: true, attributeFilter: ["hidden"] });
            const timeout = setTimeout(() => { observer.disconnect(); resolve(false); }, 20000);
          });
          if (opened) {
            examPanel.scrollIntoView({ behavior: "smooth", block: "start" });
            publishPageContext(true);
            return { ok: true, message: "La evaluación de la clase está abierta." };
          }
          const feedback = $("inlineLessonResult")?.textContent?.trim();
          return { ok: false, message: feedback || "La evaluación no terminó de cargar. Revisa el mensaje del aula e inténtalo nuevamente." };
        }
        return { ok: false, message: "La evaluación todavía está bloqueada. En esta clase debes completar la explicación, la práctica con al menos 70 % y el reto aplicado antes de iniciar el examen." };
      }
      if (window.NEXORA_ACTIVE_LEARNING_AREA && typeof window.showView === "function") {
        window.showView("aprender");
        return { ok: false, message: "Te llevé al aula activa. Abre el nivel que estás cursando; la evaluación aparece después de completar la clase, la práctica y el reto aplicado." };
      }
      window.showView?.("explorar");
      return { ok: false, message: "Las evaluaciones se abren dentro de cada clase. Primero elige un área, entra a un nivel y completa sus actividades para habilitar el examen." };
    }

    if (areaLabels[target]) {
      const label = areaLabels[target];
      if (!window.NEXORA_AUTH_STATE?.user?.id) {
        window.showView?.("cuenta");
        return { ok: false, message: "Para entrar al aula de " + label + " primero debes iniciar sesión o crear tu cuenta." };
      }
      if (window.NEXORA_PRIVACY_REQUIRED) {
        window.showView?.("privacidad");
        return { ok: false, message: "Primero debes revisar y aceptar el aviso de privacidad para entrar al aula." };
      }
      if (typeof window.openLearningArea !== "function") {
        return { ok: false, message: "El aula de " + label + " no está disponible en esta versión." };
      }
      window.openLearningArea(target);
      const activeView = document.querySelector(".view.active");
      if (activeView?.id !== "view-aprender" || window.NEXORA_ACTIVE_LEARNING_AREA !== target) {
        return { ok: false, message: "No se abrió el aula de " + label + ". Comprueba tu sesión e inténtalo otra vez." };
      }
      if (requestedLevel !== undefined && requestedLevel !== null && String(requestedLevel).trim()) {
        const rawLevel = normalize(requestedLevel);
        const numericLevel = Number(rawLevel.replace(/^nivel\\s*/, ""));
        const levelIds = { 1: "basico", 2: "intermedio", 3: "avanzado" };
        const levelId = levelIds[numericLevel] || (/^nivel \\d{1,2}$/.test(rawLevel)
          ? "nivel_" + String(numericLevel).padStart(2, "0")
          : (/^nivel_\\d{2}$/.test(rawLevel) ? rawLevel : rawLevel.replace(/ /g, "_")));
        if (typeof window.openLearningLesson !== "function") {
          return { ok: false, message: "El control de las lecciones todavía no está disponible. Recarga NEXORA e inténtalo otra vez." };
        }
        window.openLearningLesson(target, levelId);
        const lessonPanel = $("lessonPanel");
        if (!lessonPanel || lessonPanel.hidden) {
          return { ok: false, message: "No pude abrir " + String(requestedLevel) + " de " + label + ". Puede estar bloqueado por tu progreso o no estar publicado." };
        }
        publishPageContext(true);
        return { ok: true, message: "Abrí " + String(requestedLevel) + " de " + label + " en tu sesión." };
      }
      publishPageContext(true);
      return { ok: true, message: "Abrí el aula de " + label + "." };
    }

    const routes = {
      inicio: "inicio", explorar: "explorar", historia: "historia", guia: "nexora",
      aulas: "aprender", laboratorio: "laboratorio", comunidad: "comunidad",
      play: "play", nexora360: "nexora360", accesibilidad: "accesibilidad",
      perfil: "perfil", planes: "planes", herramientas: "asesoria",
      privacidad: "privacidad", tecnologia: "tecnologia", inclusion: "inclusion", cuenta: "cuenta"
    };
    const view = routes[target];
    if (!view) {
      return { ok: false, message: "No reconocí esa solicitud. Puedo abrir las secciones disponibles de NEXORA; dime el nombre, por ejemplo Mi perfil, NEXORA Lab o una de las cinco áreas." };
    }
    if (view === "aprender" && !window.NEXORA_ACTIVE_LEARNING_AREA) {
      window.showView?.("explorar");
      return { ok: false, message: "Primero elige una de las áreas de aprendizaje para abrir sus aulas." };
    }
    if (view === "aprender" && !window.NEXORA_AUTH_STATE?.user?.id) {
      window.showView?.("cuenta");
      return { ok: false, message: "Para entrar a las aulas, primero inicia sesión." };
    }
    if (typeof window.showView !== "function") {
      return { ok: false, message: "La navegación todavía no está disponible. Recarga NEXORA e inténtalo otra vez." };
    }
    window.showView(view);
    const actual = document.querySelector(".view.active");
    if (!actual || actual.id !== "view-" + view) {
      return { ok: false, message: "No pude abrir " + view + ". Puede requerir iniciar sesión o completar un paso previo." };
    }
    publishPageContext(true);
    const names = {
      inicio: "Inicio", explorar: "Explorar las cinco áreas", historia: "Conocer NEXORA",
      nexora: "Guía NEXORA", aprender: "Aulas virtuales", laboratorio: "NEXORA Lab",
      comunidad: "Comunidad", play: "NEXORA Juega", nexora360: "NEXORA 360",
      accesibilidad: "NEXORA Access", perfil: "Mi perfil", planes: "Planes",
      asesoria: "Herramientas prácticas", privacidad: "Privacidad y seguridad",
      tecnologia: "Tecnología Educativa", inclusion: "Inclusión Digital", cuenta: "Tu cuenta"
    };
    return { ok: true, message: "Abrí " + (names[view] || view) + " en tu página." };
  }

  async function handleEvent(event) {
    if (!event || typeof event.type !== "string") return;
    if (event.type === "session.created" || event.type === "session.updated") {
      setPulse("listening", "NEXO está escuchando");
      setStatus("Conectada. Puedes hablar con NEXORA con naturalidad.");
    } else if (event.type === "input_audio_buffer.speech_started") {
      setPulse("listening", "NEXO está escuchando");
      setStatus("Te escucho… Puedes interrumpirme cuando quieras.");
    } else if (event.type === "input_audio_buffer.speech_stopped") {
      setPulse("thinking", "NEXO está procesando tu mensaje");
      setStatus("Estoy entendiendo lo que me dijiste…");
    } else if (event.type === "conversation.item.input_audio_transcription.completed") {
      latestTranscript = event.transcript || "";
      if (latestTranscript) question.value = latestTranscript;
      setPulse("thinking", "NEXO está preparando una respuesta");
      setStatus("Te entendí. Estoy preparando mi respuesta.");
    } else if (event.type === "response.created" || event.type === "response.output_audio.delta") {
      setPulse("speaking", "NEXO está hablando");
    } else if (event.type === "response.output_audio_transcript.delta" || event.type === "response.output_text.delta") {
      latestAnswer += event.delta || "";
      answer.hidden = false;
      answer.textContent = latestAnswer;
    } else if (event.type === "response.output_audio_transcript.done" || event.type === "response.output_text.done") {
      if (event.transcript || event.text) latestAnswer = event.transcript || event.text;
      if (latestAnswer) {
        answer.hidden = false;
        answer.textContent = latestAnswer;
      }
      setPulse("listening", "NEXO está lista para escucharte");
      setStatus("NEXORA está lista para escucharte. Puedes continuar o cambiar de tema.");
    } else if (event.type === "response.function_call_arguments.done") {
      if (!["navigate_nexora", "get_page_context"].includes(event.name)) return;
      let args = {};
      try { args = JSON.parse(event.arguments || "{}"); } catch (_) {}
      const result = event.name === "get_page_context"
        ? { ok: true, context: getPageContext() }
        : await navigate(args.target, args.level);
      send({
        type: "conversation.item.create",
        item: {
          type: "function_call_output",
          call_id: event.call_id,
          output: JSON.stringify(result)
        }
      });
      if (event.name === "navigate_nexora" && result.ok) publishPageContext(true);
      send({ type: "response.create" });
      setPulse("thinking", "NEXO está realizando una acción");
      setStatus(result.message || "Contexto actual enviado a NEXO.");
    } else if (event.type === "error") {
      const message = event.error?.message || "Se produjo un error en la conversación de voz.";
      setPulse("error", "Hay un problema con la conexión de voz");
      setStatus("Problema de voz: " + message);
    }
  }

  async function start() {
    if (active || connecting) return;
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection) {
      setStatus("Este navegador no permite la conexión de voz segura. Usa una versión actualizada de Chrome, Edge o Safari.");
      return;
    }
    connecting = true;
    setPulse("connecting", "NEXO está conectando");
    setButtons(false);
    setStatus("Conectando la conversación de voz segura…");
    try {
      const authClient = window.NEXORA_AUTH_STATE?.client;
      if (!authClient) { speakWelcomeFallback(); throw new Error("Para conversar conmigo, inicia sesión en NEXORA."); }
      const { data, error } = await authClient.auth.getSession();
      const accessToken = data?.session?.access_token;
      if (error || !accessToken) throw new Error("Tu sesión no está activa. Inicia sesión nuevamente.");

      const tokenResponse = await fetch(API + "/api/realtime/session", {
        method: "POST",
        headers: { Authorization: "Bearer " + accessToken, "Content-Type": "application/json" },
        cache: "no-store"
      });
      const tokenData = await tokenResponse.json();
      if (!tokenResponse.ok || !tokenData.value) throw new Error(tokenData.error || "No se pudo iniciar la sesión de voz.");

      microphone = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      peer = new RTCPeerConnection();
      remoteAudio = document.createElement("audio");
      remoteAudio.autoplay = true;
      remoteAudio.playsInline = true;
      remoteAudio.setAttribute("aria-label", "Respuesta hablada de NEXORA");
      remoteAudio.style.position = "absolute";
      remoteAudio.style.width = "1px";
      remoteAudio.style.height = "1px";
      remoteAudio.style.opacity = "0";
      document.body.appendChild(remoteAudio);
      peer.ontrack = event => {
        remoteAudio.srcObject = event.streams[0];
        remoteAudio.play().then(() => {
          if (audioUnlock) audioUnlock.hidden = true;
        }).catch(() => {
          if (audioUnlock) audioUnlock.hidden = false;
          setStatus("NEXO está conectada. Pulsa «Activar sonido de NEXO» para escucharla; el navegador bloqueó el audio automático.");
        });
      };
      peer.onconnectionstatechange = () => {
        if (!peer) return;
        if (peer.connectionState === "connected") {
          active = true;
          connecting = false;
          setButtons(true);
          setPulse("listening", "NEXO está escuchando");
          setStatus("Conectada. Habla con NEXORA; puedes interrumpirla o cambiar de tema.");
        } else if (["failed", "disconnected"].includes(peer.connectionState)) {
          setStatus("La conexión de voz se interrumpió. Puedes volver a iniciarla.");
        }
      };
      channel = peer.createDataChannel("oai-events");
      channel.onopen = () => {
        welcomeAttempted = true;
        active = true;
        connecting = false;
        setButtons(true);
        setPulse("speaking", "NEXO está dando la bienvenida");
        setStatus("Conectada. Hola, soy NEXORA. ¿Qué te gustaría conversar hoy?");
        publishPageContext(true);
        send({ type: "response.create", response: { instructions: "Da esta bienvenida cálida y natural, sin alargarla: Hola, ¡bienvenida a NEXORA! Soy NEXO, tu compañero de aprendizaje. ¿Qué te gustaría descubrir, aprender o hacer hoy? Ya recibiste el contexto de la página y la sesión activa; úsalo si la persona pregunta qué está haciendo, dónde está o qué contenido tiene abierto. Después escucha y conversa con naturalidad." } });
      };
      channel.onmessage = message => {
        try { Promise.resolve(handleEvent(JSON.parse(message.data))).catch(() => {}); } catch (_) {}
      };
      channel.onclose = () => {
        if (active) setStatus("La sesión de voz se cerró. Puedes iniciarla otra vez.");
        active = false;
        setButtons(false);
      };
      microphone.getTracks().forEach(track => peer.addTrack(track, microphone));
      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);
      const sdpResponse = await fetch("https://api.openai.com/v1/realtime/calls", {
        method: "POST",
        headers: { Authorization: "Bearer " + tokenData.value, "Content-Type": "application/sdp" },
        body: offer.sdp
      });
      if (!sdpResponse.ok) throw new Error("OpenAI no aceptó la conexión de voz. Revisa la disponibilidad del servicio.");
      await peer.setRemoteDescription({ type: "answer", sdp: await sdpResponse.text() });
      active = true;
      connecting = false;
      setButtons(true);
      setStatus("Conexión establecida. Puedes hablar.");
    } catch (error) {
      await stop(false);
      if (!window.NEXORA_AUTH_STATE?.client || !window.NEXORA_AUTH_STATE?.user?.id) speakWelcomeFallback();
      setPulse("error", "No se pudo conectar la voz");
      setStatus(error?.message || "No se pudo iniciar la conversación de voz.");
    } finally {
      connecting = false;
    }
  }

  async function stop(update = true) {
    active = false;
    connecting = false;
    try { channel?.close(); } catch (_) {}
    channel = null;
    try { peer?.close(); } catch (_) {}
    peer = null;
    microphone?.getTracks().forEach(track => track.stop());
    microphone = null;
    if (remoteAudio) {
      remoteAudio.pause();
      remoteAudio.srcObject = null;
      remoteAudio.remove();
      remoteAudio = null;
    }
    setButtons(false);
    setPulse("idle", "NEXO está en espera");
    if (update) setStatus("Conversación finalizada. Tu micrófono está apagado.");
  }

  window.NEXORA_REALTIME_SEND_TEXT = text => {
    const clean = String(text || "").trim();
    if (!active || !clean) return false;
    latestAnswer = "";
    answer.hidden = false;
    answer.textContent = "NEXORA está pensando…";
    send({
      type: "conversation.item.create",
      item: { type: "message", role: "user", content: [{ type: "input_text", text: clean }] }
    });
    send({ type: "response.create" });
    question.value = "";
    setStatus("Mensaje enviado a la conversación.");
    return true;
  };
  window.NEXORA_REALTIME_RESET = () => {
    if (active || connecting) stop(true);
  };

  let pageContextTimer = null;
  if ("MutationObserver" in window) {
    const pageContextObserver = new MutationObserver(() => {
      if (!active) return;
      window.clearTimeout(pageContextTimer);
      pageContextTimer = window.setTimeout(() => publishPageContext(), 300);
    });
    document.querySelectorAll(".view").forEach(view => {
      pageContextObserver.observe(view, { attributes: true, attributeFilter: ["class"] });
    });
    const lessonPanel = $("lessonPanel");
    if (lessonPanel) {
      pageContextObserver.observe(lessonPanel, {
        attributes: true, attributeFilter: ["hidden"],
        childList: true, characterData: true, subtree: true
      });
    }
  }
  window.NEXORA_VOICE_ANSWER = text => {
    if (active || connecting) return;
    if (text) setStatus("Respuesta disponible en el panel de NEXORA.");
  };

  $("voiceToggle")?.addEventListener("click", event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const panel = $("voicePanel");
    if (panel) panel.hidden = false;
    $("voiceToggle")?.setAttribute("aria-expanded", "true");
    if (!active && !connecting) start();
  }, true);
  toggle.addEventListener("click", event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const panel = $("voicePanel");
    if (panel) panel.hidden = false;
    $("voiceToggle")?.setAttribute("aria-expanded", "true");
    if (active || connecting) stop(true);
    else start();
  }, true);
  listen.addEventListener("click", event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (active || connecting) stop(true);
    else start();
  }, true);
  if (audioUnlock) audioUnlock.addEventListener("click", async () => {
    if (remoteAudio?.srcObject) {
      try {
        await remoteAudio.play();
        audioUnlock.hidden = true;
        setStatus("Sonido activado. NEXO está lista para escucharte.");
      } catch (_) {
        setStatus("El navegador todavía no permite reproducir el audio. Comprueba el volumen y los permisos del sitio.");
      }
    } else if (!active && !connecting) {
      welcomeAttempted = false;
      start();
    }
  });
  $("voiceStop")?.addEventListener("click", () => stop(true));
  $("voiceClose")?.addEventListener("click", () => stop(true));
  $("voiceWelcome")?.addEventListener("click", () => {
    if (active) window.NEXORA_REALTIME_SEND_TEXT("Preséntate brevemente y dime en qué puedes ayudarme.");
  });
  $("voiceRead")?.addEventListener("click", () => {
    if (active) window.NEXORA_REALTIME_SEND_TEXT("Lee y explícame de forma clara el contenido de esta sección: " + readSection());
  });
  $("voiceRepeat")?.addEventListener("click", () => {
    if (active) window.NEXORA_REALTIME_SEND_TEXT("Repite tu última explicación con otras palabras.");
  });
  $("voicePause")?.addEventListener("click", () => {
    if (active) {
      send({ type: "response.cancel" });
      setStatus("Respuesta pausada. Puedes volver a hablar.");
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && (active || connecting)) stop(true);
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === "n") {
      const panel = $("voicePanel");
      if (panel) panel.hidden = false;
    }
  });
  setButtons(false);
  setPulse("connecting", "NEXO se está preparando para conversar");
  const welcomePanel = $("voicePanel");
  if (welcomePanel) {
    welcomePanel.hidden = false;
    $("voiceToggle")?.setAttribute("aria-expanded", "true");
  }
  setStatus("¡Hola! Soy NEXO. Al entrar intentaré iniciar nuestra conversación. Si el navegador solicita permiso para el micrófono, acéptalo para que pueda escucharte.");
  // Primer intento al abrir. Si la cuenta o el consentimiento aún no están listos,
  // se vuelve a intentar cuando NEXORA anuncia que la autenticación ya terminó.
  window.addEventListener("load", () => {
    window.setTimeout(() => {
      if (!active && !connecting) start();
    }, 900);
  }, { once: true });
  window.addEventListener("nexora:auth-ready", () => {
    if (window.NEXORA_PRIVACY_REQUIRED) {
      setPulse("idle", "NEXO espera la aceptación del aviso de privacidad");
      setStatus("Revisa el aviso de privacidad. Cuando lo aceptes, intentaré iniciar la conversación.");
      return;
    }
    if (!active && !connecting && window.NEXORA_AUTH_STATE?.user?.id) {
      welcomeAttempted = false;
      start();
    }
  });
})();