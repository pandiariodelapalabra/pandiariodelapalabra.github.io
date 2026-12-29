let currentMonth = "2027-01";
let currentDay = MISAL_DATA[0];
let fontSize = 17;

const dayScroller = document.getElementById("day-scroller");

function injectSpecialStyles() {
  if (document.getElementById("special-days-styles")) return;
  const style = document.createElement("style");
  style.id = "special-days-styles";
  style.textContent = `
    .day-pill.is-sunday:not(.active) {
      background: linear-gradient(135deg, #e0f2fe 0%, #dbeafe 100%) !important;
      border-color: #7dd3fc !important;
      color: #0369a1 !important;
      font-weight: 800 !important;
    }
    .day-pill.is-feast:not(.active) {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%) !important;
      border-color: #fbbf24 !important;
      color: #b45309 !important;
      font-weight: 800 !important;
    }
    .day-pill.is-sunday.is-feast:not(.active) {
      background: linear-gradient(135deg, #e0f2fe 0%, #fef3c7 100%) !important;
      border-color: #38bdf8 !important;
      color: #1e3a8a !important;
      font-weight: 800 !important;
    }
    .special-card-sunday {
      min-width: 185px;
      scroll-snap-align: start;
      padding: 11px 13px;
      border-radius: 14px;
      background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
      border: 1.5px solid #7dd3fc;
      cursor: pointer;
      transition: transform 0.15s ease;
    }
    .special-card-feast {
      min-width: 185px;
      scroll-snap-align: start;
      padding: 11px 13px;
      border-radius: 14px;
      background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
      border: 1.5px solid #fcd34d;
      cursor: pointer;
      transition: transform 0.15s ease;
    }
    .special-card-sunday-feast {
      min-width: 185px;
      scroll-snap-align: start;
      padding: 11px 13px;
      border-radius: 14px;
      background: linear-gradient(135deg, #e0f2fe 0%, #fef3c7 100%);
      border: 1.5px solid #38bdf8;
      cursor: pointer;
      transition: transform 0.15s ease;
    }
  `;
  document.head.appendChild(style);
}

function classifyDay(day) {
  const isSunday = day.diaCorto.startsWith("Dom") || day.tituloFecha.startsWith("Domingo");
  const nota = (day.notaLiturgica || "").toLowerCase();
  const cel = (day.celebracion || "").toLowerCase();
  const isFeast =
    nota.includes("solemnidad") ||
    nota.includes("fiesta") ||
    cel.includes("solemnidad") ||
    cel.includes("fiesta") ||
    cel.includes("miércoles de ceniza");
  return { isSunday, isFeast };
}

function getInitialDay() {
  const params = new URLSearchParams(window.location.search);
  const fechaParam = params.get("fecha");
  if (fechaParam) {
    const found = MISAL_DATA.find(d => d.fecha === fechaParam);
    if (found) {
      currentMonth = found.mes;
      return found;
    }
  }
  return MISAL_DATA[0];
}

function renderMonthTabs() {
  document.querySelectorAll(".month-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.month === currentMonth);
  });
}

function renderDayScroller() {
  dayScroller.innerHTML = "";
  const days = MISAL_DATA.filter(d => d.mes === currentMonth);
  days.forEach(day => {
    const { isSunday, isFeast } = classifyDay(day);
    const pill = document.createElement("button");
    let cls = "day-pill";
    if (day.fecha === currentDay.fecha) cls += " active";
    if (isSunday) cls += " is-sunday";
    if (isFeast) cls += " is-feast";
    pill.className = cls;

    if (isSunday && isFeast) {
      pill.textContent = `✨ ${day.diaCorto}`;
    } else if (isSunday) {
      pill.textContent = `☀️ ${day.diaCorto}`;
    } else if (isFeast) {
      pill.textContent = `✨ ${day.diaCorto}`;
    } else {
      pill.textContent = day.diaCorto;
    }

    pill.onclick = () => selectDay(day, false);
    dayScroller.appendChild(pill);
  });
}

function renderSpecialHighlights() {
  const headings = Array.from(document.querySelectorAll("section.card h3"));
  const targetH3 = headings.find(h =>
    h.textContent.includes("Solemnidades y Fiestas") ||
    h.textContent.includes("Domingos y Fiestas")
  );
  if (!targetH3) return;

  targetH3.textContent = "Domingos y Fiestas del Mes";
  const scrollerContainer = targetH3.nextElementSibling;
  if (!scrollerContainer) return;

  const daysOfMonth = MISAL_DATA.filter(d => d.mes === currentMonth);
  const specialDays = daysOfMonth.filter(d => {
    const { isSunday, isFeast } = classifyDay(d);
    return isSunday || isFeast;
  });

  scrollerContainer.innerHTML = "";
  specialDays.forEach(day => {
    const { isSunday, isFeast } = classifyDay(day);
    const card = document.createElement("div");

    let badgeLabel = "";
    let dateColor = "#0369a1";
    if (isSunday && isFeast) {
      card.className = "special-card-sunday-feast";
      badgeLabel = "☀️ DÍA DEL SEÑOR · ✨ FIESTA";
      dateColor = "#1e3a8a";
    } else if (isSunday) {
      card.className = "special-card-sunday";
      badgeLabel = "☀️ DÍA DEL SEÑOR";
      dateColor = "#0369a1";
    } else {
      card.className = "special-card-feast";
      badgeLabel = "✨ SOLEMNIDAD / FIESTA";
      dateColor = "#b45309";
    }

    const shortMonth = day.mes === "2027-02" ? "Feb" : "Ene";
    card.innerHTML = `
      <div style="font-size:0.68rem; font-weight:800; letter-spacing:0.3px; color:${dateColor}; margin-bottom:2px;">${badgeLabel}</div>
      <strong style="font-size:0.84rem; color:${dateColor};">${day.diaCorto} ${shortMonth}</strong>
      <div style="font-weight:700; font-size:0.88rem; margin-top:2px; color:#1e293b;">${day.celebracion}</div>
    `;
    card.onclick = () => selectDay(day, true);
    scrollerContainer.appendChild(card);
  });
}

function selectDay(dayOrFecha, shouldScroll = false) {
  const day = typeof dayOrFecha === "string"
    ? MISAL_DATA.find(d => d.fecha === dayOrFecha)
    : dayOrFecha;

  if (!day) {
    alert("Esta fecha aún se está preparando en el misal.");
    return;
  }

  currentDay = day;
  currentMonth = day.mes;

  const badgeColor = day.colorHex || "#d97706";
  document.documentElement.style.setProperty("--liturgical-color", badgeColor);

  const badgeEl = document.getElementById("liturgical-badge");
  badgeEl.textContent = `Color litúrgico: ${day.colorLiturgico}`;
  badgeEl.style.backgroundColor = badgeColor;
  badgeEl.style.color = "#ffffff";

  document.getElementById("day-title").textContent = day.tituloFecha;
  document.getElementById("day-celebration").textContent = day.celebracion;
  document.getElementById("day-rubric-note").textContent = `📌 ${day.notaLiturgica}`;

  document.getElementById("gloria-box").style.display = day.tieneGloria ? "block" : "none";
  document.getElementById("oracion-colecta").textContent = day.oracionColecta;

  document.getElementById("r1-cita").textContent = day.r1Cita;
  document.getElementById("r1-texto").textContent = day.r1Texto;

  document.getElementById("salmo-cita").textContent = day.salmoCita;
  document.getElementById("salmo-antifona").textContent = day.salmoAntifona;
  document.getElementById("salmo-texto").textContent = day.salmoTexto;

  const r2Container = document.getElementById("r2-container");
  if (day.r2Cita) {
    r2Container.style.display = "block";
    document.getElementById("r2-cita").textContent = day.r2Cita;
    document.getElementById("r2-texto").textContent = day.r2Texto;
  } else {
    r2Container.style.display = "none";
  }

  document.getElementById("ev-aclamacion").textContent = day.evAclamacion;
  document.getElementById("ev-cita-intro").textContent = day.evCitaIntro;
  document.getElementById("ev-cita").textContent = day.evCita;
  document.getElementById("ev-texto").textContent = day.evTexto;

  document.getElementById("ref-titulo").textContent = day.refTitulo;
  document.getElementById("ref-texto").textContent = day.refTexto;
  document.getElementById("credo-box").style.display = day.tieneCredo ? "block" : "none";

  document.getElementById("oracion-ofrendas").textContent = day.oracionOfrendas;
  document.getElementById("oracion-postcomunion").textContent = day.oracionPostcomunion;

  document.getElementById("semilla-frase").textContent = day.semillaFrase;
  document.getElementById("semilla-reto").textContent = day.semillaReto;
  document.getElementById("santo-nombre").textContent = day.santoNombre;
  document.getElementById("santo-bio").textContent = day.santoBio;
  document.getElementById("oracion-texto").textContent = day.oracionTexto;

  const newUrl = `${window.location.pathname}?fecha=${day.fecha}`;
  window.history.replaceState({}, "", newUrl);

  renderMonthTabs();
  renderDayScroller();
  renderSpecialHighlights();

  if (shouldScroll) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".content-card").forEach(c => c.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.target).classList.add("active");
  };
});

document.querySelectorAll(".month-btn").forEach(btn => {
  btn.onclick = () => {
    currentMonth = btn.dataset.month;
    const firstOfMonth = MISAL_DATA.find(d => d.mes === currentMonth);
    if (firstOfMonth) selectDay(firstOfMonth, false);
  };
});

document.getElementById("btn-font-up").onclick = () => {
  if (fontSize < 24) {
    fontSize += 2;
    document.documentElement.style.setProperty("--font-size-base", fontSize + "px");
  }
};
document.getElementById("btn-font-down").onclick = () => {
  if (fontSize > 14) {
    fontSize -= 2;
    document.documentElement.style.setProperty("--font-size-base", fontSize + "px");
  }
};
document.getElementById("btn-theme").onclick = () => {
  document.body.classList.toggle("warm-mode");
};
document.getElementById("btn-whatsapp").onclick = () => {
  const shareUrl = `${window.location.origin}${window.location.pathname}?fecha=${currentDay.fecha}`;
  const mensaje = `📖 *Pan diario de la Palabra* (Táchira)\n📅 *${currentDay.tituloFecha}*\n✨ _${currentDay.celebracion}_\n\n🌱 *Semilla de hoy:* ${currentDay.semillaFrase}\n\n👉 Sigue la Misa completa, las lecturas y la reflexión aquí:\n${shareUrl}`;
  window.open(`whatsapp://send?text=${encodeURIComponent(mensaje)}`, "_blank");
};

document.getElementById("btn-copy-link").onclick = () => {
  const shareUrl = `${window.location.origin}${window.location.pathname}?fecha=${currentDay.fecha}`;
  navigator.clipboard.writeText(shareUrl);
  alert("¡Enlace del día copiado! Listo para compartir.");
};

document.getElementById("btn-print").onclick = () => {
  const printArea = document.getElementById("print-layout");
  const daysOfMonth = MISAL_DATA.filter(d => d.mes === currentMonth);
  const portadaImg = currentMonth === "2027-02" ? "febreportada.jpg" : "enerportada.jpg";
  const contraportadaImg = currentMonth === "2027-02" ? "febrecontraport.jpg" : "enercontraport.jpg";

  let html = `
    <div class="print-cover" style="padding-top:0;">
      <img src="${portadaImg}" alt="Portada Pan diario de la Palabra" style="width:100%; max-height:190mm; object-fit:contain;" />
    </div>

    <div class="print-ordinary">
      <h2>Ordinario de la Santa Misa (IGMR, nn. 46–90)</h2>
      <div class="print-sec">A) Ritos iniciales</div>
      <p><strong>Entrada, saludo al altar y al pueblo:</strong> En el nombre del Padre... (<strong>R/.</strong> Amén). La gracia de nuestro Señor Jesucristo... estén con todos ustedes (<strong>R/.</strong> Y con tu espíritu).<br>
      <strong>Acto penitencial · Señor, ten piedad:</strong> Yo confieso ante Dios todopoderoso y ante ustedes, hermanos... · Señor, ten piedad / Cristo, ten piedad / Señor, ten piedad.<br>
      <strong>Gloria a Dios en el cielo</strong> (cuando corresponde) y <strong>Colecta</strong> propia del día.</p>

      <div class="print-sec">B) Liturgia de la Palabra</div>
      <p><strong>Silencio · Lecturas bíblicas:</strong> <em>Palabra de Dios</em> (<strong>R/.</strong> Te alabamos, Señor).<br>
      <strong>Salmo responsorial · Aclamación antes del Evangelio · Evangelio:</strong> El Señor esté con ustedes (<strong>R/.</strong> Y con tu espíritu) · Lectura del santo Evangelio... (<strong>R/.</strong> Gloria a ti, Señor). Al final: <em>Palabra del Señor</em> (<strong>R/.</strong> Gloria a ti, Señor Jesús).<br>
      <strong>Homilía · Profesión de fe</strong> (Credo) · <strong>Oración universal</strong> (<em>R/. Te lo pedimos, Señor</em>).</p>

      <div class="print-sec">C) Liturgia eucarística</div>
      <p><strong>Preparación de los dones:</strong> Oren, hermanos... (<strong>R/.</strong> El Señor reciba de tus manos este sacrificio...). <strong>Oración sobre las ofrendas</strong> propia del día.<br>
      <strong>Plegaria Eucarística:</strong> Prefacio · Santo · Consagración (<em>De rodillas</em>): Este es el Misterio de la fe (<strong>R/.</strong> Anunciamos tu muerte, proclamamos tu resurrección. ¡Ven, Señor Jesús!).<br>
      <strong>Rito de la comunión:</strong> Oración del Señor (Padre nuestro) · Rito de la paz · Fracción del Pan (Cordero de Dios) · Comunión (<em>Señor, no soy digno...</em>) · <strong>Oración después de la Comunión</strong> propia del día.</p>

      <div class="print-sec">D) Rito de conclusión</div>
      <p><strong>a)</strong> Breves avisos, si fuere necesario.<br>
      <strong>b)</strong> El saludo y la bendición del sacerdote (en algunos días con oración sobre el pueblo o fórmula más solemne): El Señor esté con ustedes (<strong>R/.</strong> Y con tu espíritu) · La bendición de Dios todopoderoso... (<strong>R/.</strong> Amén).<br>
      <strong>c)</strong> La despedida del pueblo: Pueden ir en paz (<strong>R/.</strong> Demos gracias a Dios).<br>
      <strong>d)</strong> El beso del altar por parte del sacerdote y del diácono y después la inclinación profunda al altar de parte del sacerdote, del diácono y de los demás ministros.</p>
      
      <div class="print-footer">
        <span>© 2027 <strong>Pan diario de la Palabra</strong> · Alimento para el alma</span>
        <span>Táchira, Venezuela</span>
      </div>
    </div>
  `;

  daysOfMonth.forEach(d => {
    html += `
      <div class="print-day">
        <h2>${d.tituloFecha} (${d.colorLiturgico})</h2>
        <p><strong>${d.celebracion}</strong> · <span class="print-rub">${d.notaLiturgica}</span></p>
        <div class="print-sec">A) Colecta</div>
        <p>${d.oracionColecta}</p>
        <div class="print-sec">B) Liturgia de la Palabra</div>
        <p><strong>Primera Lectura (${d.r1Cita}):</strong> ${d.r1Texto}</p>
        <p><strong>Salmo (${d.salmoCita}) · ${d.salmoAntifona}:</strong> ${d.salmoTexto}</p>
        ${d.r2Cita ? `<p><strong>Segunda Lectura (${d.r2Cita}):</strong> ${d.r2Texto}</p>` : ""}
        <p><em>${d.evAclamacion}</em><br><strong>Evangelio (${d.evCita}):</strong> ${d.evTexto}</p>
        <p><strong>Reflexión (${d.refTitulo}):</strong> ${d.refTexto}</p>
        <div class="print-sec">C) Liturgia eucarística (Oraciones propias)</div>
        <p><strong>Oración sobre las ofrendas:</strong> ${d.oracionOfrendas}<br>
        <strong>Oración después de la Comunión:</strong> ${d.oracionPostcomunion}</p>
        <div class="print-sec">🌱 Semilla de Hoy (${d.santoNombre})</div>
        <p>${d.semillaFrase} — <em>Reto: ${d.semillaReto}</em></p>
        <div class="print-footer">
          <span>© 2027 <strong>Pan diario de la Palabra</strong> · Alimento para el alma</span>
          <span>Táchira, Venezuela</span>
        </div>
      </div>
    `;
  });

  html += `
    <div class="print-cover" style="padding-top:0; page-break-after:auto;">
      <img src="${contraportadaImg}" alt="Contraportada Pan diario de la Palabra" style="width:100%; max-height:190mm; object-fit:contain;" />
    </div>
  `;

  printArea.innerHTML = html;
  setTimeout(() => {
    window.print();
  }, 400);
};

injectSpecialStyles();
selectDay(getInitialDay(), false);

if (new URLSearchParams(window.location.search).get("modo") === "imprenta") {
  document.getElementById("btn-print").style.display = "block";
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js");
}
let deferredPrompt;
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  deferredPrompt = e;
  const installBox = document.getElementById("install-box");
  if (installBox) installBox.style.display = "block";
});

const btnInstall = document.getElementById("btn-install-pwa");
if (btnInstall) {
  btnInstall.onclick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    document.getElementById("install-box").style.display = "none";
  };
}
