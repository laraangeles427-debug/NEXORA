/* NEXORA 360 · Herramientas profesionales locales
 * Libro diario/mayor didáctico, plan de negocio, tablero Kanban y límite personal.
 * Los datos permanecen en este navegador; no son registros contables oficiales.
 */
(() => {
  "use strict";
  const root = document.querySelector("#view-nexora360 .nx360-grid");
  if (!root || document.getElementById("nx360-professional-tools")) return;

  const userId = String(window.NEXORA_AUTH_STATE?.user?.id || "guest").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80) || "guest";
  let prefix = "nexora360-professional-v1:" + userId + ":";
  const read = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(prefix + key) || "null");
      return value ?? fallback;
    } catch (_) { return fallback; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(prefix + key, JSON.stringify(value)); return true; }
    catch (_) { return false; }
  };
  const money = value => new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" }).format(Number(value) || 0);
  const localDate = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-"); };
  const localMonth = () => localDate().slice(0,7);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const field = (labelText, id, type, options = {}) => {
    const label = el("label", "nx360-pro-field");
    label.htmlFor = id;
    label.append(el("span", "", labelText));
    const input = document.createElement(type === "select" ? "select" : "input");
    input.id = id;
    input.name = id;
    if (type !== "select") input.type = type;
    if (options.min !== undefined) input.min = String(options.min);
    if (options.step !== undefined) input.step = String(options.step);
    if (options.maxLength) input.maxLength = options.maxLength;
    if (options.required !== false) input.required = true;
    if (options.placeholder) input.placeholder = options.placeholder;
    if (options.value !== undefined) input.value = options.value;
    if (options.options) options.options.forEach(([value, labelText]) => {
      const option = document.createElement("option");
      option.value = value; option.textContent = labelText; input.append(option);
    });
    label.append(input);
    return { label, input };
  };
  const button = (text, cls = "nx360-pro-button", type = "button") => {
    const b = el("button", cls, text); b.type = type; return b;
  };
  const status = (text = "") => {
    const node = el("p", "nx360-pro-status", text);
    node.setAttribute("role", "status"); node.setAttribute("aria-live", "polite");
    return node;
  };
  const card = (number, category, title, description) => {
    const article = el("article", "nx360-card nx360-pro-card");
    const top = el("div", "nx360-card-top");
    top.append(el("span", "nx360-index", number + " / " + category), el("span", "nx360-chip", "HERRAMIENTA"));
    article.append(top, el("h2", "", title), el("p", "", description));
    return article;
  };
  const section = el("section", "nx360-pro-tools");
  section.id = "nx360-professional-tools";
  section.setAttribute("aria-labelledby", "nx360ProTitle");
  section.append(el("div", "nx360-pro-eyebrow", "APLICACIÓN PRÁCTICA · HERRAMIENTAS DE GESTIÓN"));
  section.append(el("h2", "nx360-pro-title", "De la idea al control"));
  const intro = el("p", "nx360-pro-intro", "Organiza operaciones, construye un proyecto, coordina tareas y aprende a controlar tus recursos. Los registros son didácticos y se guardan en este dispositivo.");
  section.append(intro);

  // 01 · Libro diario y vista resumida del mayor.
  const journal = card("07", "CONTABILIDAD", "Libro diario y mayor", "Registra asientos sencillos de doble partida. Cada operación debe mantener iguales el debe y el haber.");
  const jForm = el("form", "nx360-pro-form");
  const jDate = field("Fecha", "nx360JDate", "date", { value: localDate() });
  const jDesc = field("Descripción de la operación", "nx360JDesc", "text", { maxLength: 120, placeholder: "Ej. Aporte inicial de capital" });
  const jDebit = field("Cuenta que recibe el debe", "nx360JDebit", "text", { maxLength: 70, placeholder: "Ej. Caja" });
  const jCredit = field("Cuenta que recibe el haber", "nx360JCredit", "text", { maxLength: 70, placeholder: "Ej. Capital" });
  const jAmount = field("Importe ($)", "nx360JAmount", "number", { min: 0.01, step: 0.01, placeholder: "0.00" });
  [jDate,jDesc,jDebit,jCredit,jAmount].forEach(x => jForm.append(x.label));
  const jSubmit = button("Registrar asiento", "nx360-pro-button", "submit");
  jForm.append(jSubmit);
  const jStatus = status();
  const jTotals = el("div", "nx360-pro-summary");
  const jTableWrap = el("div", "nx360-pro-table-wrap");
  const jTable = document.createElement("table"); jTable.className = "nx360-pro-table";
  const jHead = document.createElement("thead"), jHeadRow = document.createElement("tr");
  ["Fecha","Concepto","Cuenta","Debe","Haber"].forEach(t => jHeadRow.append(el("th","",t)));
  jHead.append(jHeadRow); jTable.append(jHead);
  const jBody = document.createElement("tbody"); jTable.append(jBody); jTableWrap.append(jTable);
  const jLedgerTitle = el("h3", "nx360-pro-subtitle", "Resumen del libro mayor por cuenta");
  const jLedger = el("div", "nx360-pro-ledger");
  const jNote = el("p", "nx360-pro-note", "Alcance didáctico: este formulario registra un asiento simple de dos cuentas. No reemplaza un sistema contable, comprobantes, validación tributaria ni libros oficiales.");
  journal.append(jForm,jSubmit,jStatus,jTotals,jTableWrap,jLedgerTitle,jLedger,jNote);

  let journalRows = read("journal", []);
  function renderJournal() {
    jBody.replaceChildren(); jLedger.replaceChildren();
    let debitTotal = 0, creditTotal = 0;
    const ledger = new Map();
    journalRows.forEach(entry => {
      debitTotal += entry.amount; creditTotal += entry.amount;
      const addLedger = (name, debit, credit) => {
        const key = name.toLocaleLowerCase("es");
        const row = ledger.get(key) || { name, debit: 0, credit: 0 };
        row.debit += debit; row.credit += credit; ledger.set(key, row);
      };
      addLedger(entry.debitAccount, entry.amount, 0);
      addLedger(entry.creditAccount, 0, entry.amount);
      [[entry.debitAccount,entry.amount,0],[entry.creditAccount,0,entry.amount]].forEach(([account,debit,credit],i) => {
        const tr = document.createElement("tr");
        [entry.date,entry.description,account,money(debit),money(credit)].forEach(value => tr.append(el("td","",String(value))));
        if (i === 1) tr.className = "nx360-pro-credit-row";
        jBody.append(tr);
      });
    });
    jTotals.replaceChildren(
      el("div","nx360-pro-stat", "Debe: " + money(debitTotal)),
      el("div","nx360-pro-stat", "Haber: " + money(creditTotal)),
      el("div","nx360-pro-stat nx360-pro-balanced", "Diferencia: " + money(Math.abs(debitTotal-creditTotal)))
    );
    if (!journalRows.length) { const emptyRow = document.createElement("tr"); const emptyCell = el("td", "", "Aún no hay asientos registrados."); emptyCell.colSpan = 5; emptyRow.append(emptyCell); jBody.append(emptyRow); }
    if (!ledger.size) jLedger.append(el("p","nx360-pro-empty","El mayor aparecerá cuando registres el primer asiento."));
    [...ledger.values()].sort((a,b)=>a.name.localeCompare(b.name,"es")).forEach(row => {
      const item = el("div","nx360-pro-ledger-item");
      item.append(el("strong","",row.name),el("span","", "Debe " + money(row.debit) + " · Haber " + money(row.credit) + " · Saldo " + money(Math.abs(row.debit-row.credit))));
      jLedger.append(item);
    });
    jStatus.textContent = journalRows.length + " asiento(s) guardado(s) en este dispositivo.";
  }
  jForm.addEventListener("submit", event => {
    event.preventDefault();
    const amount = Number(jAmount.input.value);
    if (!jForm.reportValidity() || !Number.isFinite(amount) || amount <= 0 || jDebit.input.value.trim().toLowerCase() === jCredit.input.value.trim().toLowerCase()) {
      jStatus.textContent = "Revisa los datos. Las cuentas del debe y del haber deben ser distintas y el importe mayor que cero."; return;
    }
    journalRows.push({ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), date: jDate.input.value, description: jDesc.input.value.trim(), debitAccount: jDebit.input.value.trim(), creditAccount: jCredit.input.value.trim(), amount: Number(amount.toFixed(2)) });
    journalRows = journalRows.slice(-100);
    if (!write("journal", journalRows)) { jStatus.textContent = "No se pudo guardar. Comprueba el espacio disponible del navegador."; return; }
    jDesc.input.value = ""; jAmount.input.value = ""; renderJournal();
  });

  // 02 · Plan de negocio compacto y calculable.
  const business = card("08", "EMPRENDIMIENTO", "Constructor de plan de negocio", "Define a quién ayudas, qué ofreces y cómo se sostiene económicamente tu propuesta.");
  const bForm = el("form", "nx360-pro-form nx360-pro-business-form");
  const bName = field("Nombre del proyecto", "nx360BName", "text", { maxLength: 90, placeholder: "Ej. EcoLunch" });
  const bClient = field("Cliente principal", "nx360BClient", "text", { maxLength: 120, placeholder: "¿A quién va dirigido?" });
  const bProblem = field("Necesidad que resuelve", "nx360BProblem", "text", { maxLength: 180, placeholder: "¿Qué problema atiende?" });
  const bOffer = field("Producto o servicio", "nx360BOffer", "text", { maxLength: 150, placeholder: "¿Qué vas a ofrecer?" });
  const bValue = field("Propuesta de valor", "nx360BValue", "text", { maxLength: 180, placeholder: "¿Por qué te elegirían?" });
  const bChannel = field("Canal principal", "nx360BChannel", "text", { maxLength: 120, placeholder: "Ej. Venta directa y redes" });
  const bPrice = field("Precio por unidad ($)", "nx360BPrice", "number", { min: 0.01, step: 0.01, value: "10" });
  const bCost = field("Costo variable por unidad ($)", "nx360BCost", "number", { min: 0, step: 0.01, value: "4" });
  const bFixed = field("Costos fijos mensuales ($)", "nx360BFixed", "number", { min: 0, step: 0.01, value: "200" });
  const bUnits = field("Ventas estimadas al mes (unidades)", "nx360BUnits", "number", { min: 0, step: 1, value: "60" });
  [bName,bClient,bProblem,bOffer,bValue,bChannel,bPrice,bCost,bFixed,bUnits].forEach(x=>bForm.append(x.label));
  const bCalc = button("Calcular viabilidad didáctica","nx360-pro-button","submit");
  bForm.append(bCalc);
  const bResult = el("div","nx360-pro-result"); bResult.setAttribute("role","status"); bResult.setAttribute("aria-live","polite");
  const bSave = button("Guardar mi plan");
  const bStatus = status();
  const savedPlan = read("business-plan", null);
  if (savedPlan) [bName,bClient,bProblem,bOffer,bValue,bChannel,bPrice,bCost,bFixed,bUnits].forEach((f,i)=>f.input.value=savedPlan[["name","client","problem","offer","value","channel","price","cost","fixed","units"][i]] ?? f.input.value);
  let latestBusiness = null;
  bForm.addEventListener("submit",event=>{
    event.preventDefault();
    if(!bForm.reportValidity())return;
    const price=Number(bPrice.input.value),cost=Number(bCost.input.value),fixed=Number(bFixed.input.value),units=Number(bUnits.input.value);
    if(![price,cost,fixed,units].every(Number.isFinite)||price<=0||cost<0||fixed<0||units<0||price<=cost){bResult.textContent="El precio debe ser mayor que el costo variable y los demás valores deben ser válidos.";latestBusiness=null;return}
    const contribution=price-cost,breakEven=Math.ceil(fixed/contribution),revenue=price*units,profit=(price-cost)*units-fixed;
    latestBusiness={name:bName.input.value.trim(),client:bClient.input.value.trim(),problem:bProblem.input.value.trim(),offer:bOffer.input.value.trim(),value:bValue.input.value.trim(),channel:bChannel.input.value.trim(),price,cost,fixed,units,breakEven,revenue,profit};
    bResult.textContent="Margen de contribución: "+money(contribution)+" por unidad. Punto de equilibrio estimado: "+breakEven+" unidades. Ingresos estimados: "+money(revenue)+". Resultado antes de otros conceptos: "+money(profit)+". "+(profit>=0?"El escenario cubre los costos fijos bajo estos supuestos.":"El escenario no cubre los costos fijos bajo estos supuestos.");
  });
  bSave.addEventListener("click",()=>{if(!latestBusiness){bStatus.textContent="Primero completa y calcula el plan.";return}if(write("business-plan",latestBusiness))bStatus.textContent="Plan guardado en este dispositivo.";else bStatus.textContent="No se pudo guardar el plan."});
  business.append(bForm,bResult,bSave,bStatus,el("p","nx360-pro-note","Estimación simplificada: no incluye impuestos, depreciación, inventarios, financiamiento ni estacionalidad. No es una recomendación de inversión ni sustituye un estudio de mercado."));

  // 03 · Tablero Kanban personal.
  const kanban = card("09", "ORGANIZACIÓN", "Tarjetas Kanban", "Visualiza tus tareas y muévelas entre Por hacer, En proceso y Hecho.");
  const kForm = el("form","nx360-pro-form nx360-pro-kanban-form");
  const kTitle = field("Nueva tarea","nx360KTitle","text",{maxLength:100,placeholder:"Ej. Preparar el análisis de costos"});
  const kPriority = field("Prioridad","nx360KPriority","select",{options:[["normal","Normal"],["alta","Alta"],["urgente","Urgente"]]});
  kForm.append(kTitle.label,kPriority.label,button("Añadir tarjeta","nx360-pro-button","submit"));
  const kStatus = status();
  const kBoard = el("div","nx360-pro-board");
  kanban.append(kForm,kStatus,kBoard,el("p","nx360-pro-note","Tablero personal local. Las tarjetas no se asignan a otras personas ni se sincronizan con un aula docente."));
  let tasks = read("kanban",[]);
  function renderKanban(){
    kBoard.replaceChildren();
    const columns=[["todo","Por hacer"],["doing","En proceso"],["done","Hecho"]];
    columns.forEach(([key,label])=>{
      const col=el("section","nx360-pro-column");col.setAttribute("aria-label",label);
      const head=el("div","nx360-pro-column-head");head.append(el("h3","",label),el("span","",String(tasks.filter(t=>t.status===key).length)));
      col.append(head);
      const list=el("div","nx360-pro-column-list");
      tasks.filter(t=>t.status===key).forEach(task=>{
        const item=el("article","nx360-pro-task");
        const title=el("strong","",task.title); item.append(title,el("small","", "Prioridad: "+({normal:"Normal",alta:"Alta",urgente:"Urgente"}[task.priority]||"Normal")));
        const move=el("label","nx360-pro-move-label","Mover tarjeta");
        const select=document.createElement("select");select.setAttribute("aria-label","Estado de "+task.title);
        columns.forEach(([value,text])=>{const option=document.createElement("option");option.value=value;option.textContent=text;select.append(option)});
        select.value=task.status;select.addEventListener("change",()=>{task.status=select.value;write("kanban",tasks);renderKanban()});
        move.append(select);item.append(move);
        const remove=button("Eliminar","nx360-pro-remove");remove.addEventListener("click",()=>{tasks=tasks.filter(t=>t.id!==task.id);write("kanban",tasks);renderKanban()});item.append(remove);
        list.append(item);
      });
      if(!list.childElementCount)list.append(el("p","nx360-pro-empty","Sin tarjetas."));
      col.append(list);kBoard.append(col);
    });
    kStatus.textContent=tasks.length+" tarjeta(s) en el tablero.";
  }
  kForm.addEventListener("submit",event=>{event.preventDefault();if(!kForm.reportValidity())return;tasks.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),title:kTitle.input.value.trim(),priority:kPriority.input.value,status:"todo"});tasks=tasks.slice(-90);write("kanban",tasks);kTitle.input.value="";renderKanban()});

  // 04 · Límite personal de gastos.
  const limit = card("10", "EDUCACIÓN FINANCIERA", "Mi límite personal", "Define un máximo mensual y registra gastos para observar cuánto presupuesto queda disponible.");
  const lForm=el("form","nx360-pro-form nx360-pro-limit-form");
  const lMonth=field("Mes de control","nx360LMonth","month",{value:localMonth()});
  const lLimit=field("Límite mensual ($)","nx360LLimit","number",{min:0.01,step:0.01,value:"100"});
  const lCategory=field("Categoría","nx360LCategory","select",{options:[["alimentacion","Alimentación"],["transporte","Transporte"],["estudio","Estudio"],["hogar","Hogar"],["ocio","Ocio"],["otro","Otro"]]});
  const lDesc=field("Descripción","nx360LDesc","text",{maxLength:100,placeholder:"Ej. Materiales escolares"});
  const lAmount=field("Importe ($)","nx360LAmount","number",{min:0.01,step:0.01,placeholder:"0.00"});
  [lMonth,lLimit,lCategory,lDesc,lAmount].forEach(x=>lForm.append(x.label));
  const lSubmit=button("Registrar gasto","nx360-pro-button","submit");lForm.append(lSubmit);
  const lSummary=el("div","nx360-pro-limit-summary");lSummary.setAttribute("aria-live","polite");
  const lList=el("div","nx360-pro-expenses");
  const lStatus=status();
  let limits=read("limits",{});
  function renderLimit(){
    lSummary.replaceChildren();lList.replaceChildren();
    const month=lMonth.input.value||localMonth();
    const record=limits[month]||{limit:Number(lLimit.input.value)||100,expenses:[]};
    lLimit.input.value=String(record.limit);
    const spent=record.expenses.reduce((sum,x)=>sum+x.amount,0),remaining=record.limit-spent,pct=record.limit>0?spent/record.limit*100:0;
    const amount=el("div","nx360-pro-limit-amount",money(remaining)+" disponibles");
    const detail=el("p","",money(spent)+" utilizados de "+money(record.limit)+" · "+Math.min(999,Math.round(pct))+"% del límite");
    const progress=document.createElement("progress");progress.max=100;progress.value=Math.min(100,pct);progress.setAttribute("aria-label","Porcentaje del límite mensual utilizado");
    lSummary.append(amount,detail,progress);
    if(pct>=100)lSummary.append(el("p","nx360-pro-alert","Has alcanzado o superado el límite mensual. Revisa tus gastos antes de realizar nuevas compras."));
    else if(pct>=80)lSummary.append(el("p","nx360-pro-warning","Atención: ya utilizaste al menos el 80 % de tu límite mensual."));
    if(!record.expenses.length)lList.append(el("p","nx360-pro-empty","Todavía no hay gastos para este mes."));
    record.expenses.forEach(item=>{const row=el("div","nx360-pro-expense");row.append(el("span","",item.description+" · "+item.categoryLabel),el("strong","",money(item.amount)));lList.append(row)});
    lStatus.textContent=record.expenses.length+" gasto(s) registrados para "+month+".";
  }
  lMonth.input.addEventListener("change",renderLimit);
  lLimit.input.addEventListener("change",()=>{const month=lMonth.input.value,record=limits[month]||{expenses:[]};record.limit=Number(lLimit.input.value);limits[month]=record;write("limits",limits);renderLimit()});
  lForm.addEventListener("submit",event=>{event.preventDefault();if(!lForm.reportValidity())return;const month=lMonth.input.value,amount=Number(lAmount.input.value);if(!Number.isFinite(amount)||amount<=0){lStatus.textContent="Ingresa un importe válido.";return}const record=limits[month]||{limit:Number(lLimit.input.value),expenses:[]};record.limit=Number(lLimit.input.value);record.expenses.push({date:localDate(),description:lDesc.input.value.trim(),categoryLabel:lCategory.input.selectedOptions[0].textContent,amount:Number(amount.toFixed(2))});limits[month]=record;if(!write("limits",limits)){lStatus.textContent="No se pudo guardar el gasto.";return}lDesc.input.value="";lAmount.input.value="";renderLimit()});
  limit.append(lForm,lSummary,lList,lStatus,el("p","nx360-pro-note","Herramienta educativa de organización personal. No se conecta a cuentas bancarias, no bloquea compras y no ofrece asesoría financiera."));

  section.append(journal,business,kanban,limit);
  root.append(section);
  renderJournal(); renderKanban(); renderLimit();

  // Reasigna el espacio local cuando Supabase confirma o cambia la sesión.
  // Nunca copia datos de invitado a una cuenta: evita mezclar información entre estudiantes.
  window.addEventListener("nexora:auth-ready", () => {
    const activeId = String(window.NEXORA_AUTH_STATE?.user?.id || "guest").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80) || "guest";
    const nextPrefix = "nexora360-professional-v1:" + activeId + ":";
    if (nextPrefix === prefix) return;
    prefix = nextPrefix;
    journalRows = read("journal", []);
    tasks = read("kanban", []);
    limits = read("limits", {});
    renderJournal(); renderKanban(); renderLimit();
  });
})();