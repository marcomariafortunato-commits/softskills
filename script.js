/* =========================================================
   Servizio Ciclo passivo — logica (JavaScript vanilla)
   Carica data.json e costruisce il sito. Nessuna dipendenza.
   ========================================================= */

const SVGNS = "http://www.w3.org/2000/svg";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const el = (tag, cls, txt) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (txt != null) n.textContent = txt;
  return n;
};

// I sette nodi tematici della mappa (oltre al nodo centrale).
const MAP_NODES = [
  { id: "cosa-fa",        label: "Cosa fa" },
  { id: "componenti",     label: "Dimensione" },
  { id: "dove",           label: "Dove" },
  { id: "dipendenze",     label: "Dipendenze" },
  { id: "stakeholder",    label: "Stakeholder" },
  { id: "punti-delicati", label: "Punti delicati", focus: true },
  { id: "soft-skills",    label: "Soft skills" }
];

document.addEventListener("DOMContentLoaded", init);

async function init() {
  // Avvia in modalità "Sintesi" (coerente con lo stato dei pulsanti in HTML).
  document.body.classList.add("mode-sintesi");

  let data;
  try {
    const res = await fetch("data.json");
    if (!res.ok) throw new Error(res.status);
    data = await res.json();
  } catch (e) {
    $("#content").prepend(
      el("p", "alert",
        "Impossibile caricare data.json. Se apri il sito con doppio clic (file://), avvialo invece da un server locale, ad esempio: python3 -m http.server")
    );
    return;
  }

  renderHero(data);
  renderMap();
  renderCentrale(data.centrale);
  renderCosaFa(data.cosaFa);
  renderComponenti(data.componenti);
  renderDove(data.dove);
  renderDipendenze(data.dipendenze);
  renderStakeholder(data.stakeholder);
  renderPuntiDelicati(data.puntiDelicati, data.areeCriticita);
  renderSoftSkills(data.softSkills);
  renderChiusura(data.sintesiFinale);

  buildSidenav();
  setupControls();
  setupScrollspy();
}

/* ---------- Hero ---------- */
function renderHero(d) {
  $("#hero-eyebrow").textContent = "Servizio Ciclo passivo";
  $("#hero-title").textContent = d.meta.titolo;
  $("#hero-subtitle").textContent = d.meta.sottotitolo;
  $("#hero-lead").textContent = d.meta.descrizione;
  document.title = d.meta.titolo;
}

/* ---------- Mappa SVG ---------- */
function renderMap() {
  const linksG = $("#map-links");
  const nodesG = $("#map-nodes");
  const cx = 410, cy = 310, R = 218;
  const nw = 152, nh = 56;

  // Nodo centrale (ellisse scura).
  const centerG = document.createElementNS(SVGNS, "g");
  centerG.setAttribute("class", "node node--center");
  centerG.setAttribute("tabindex", "0");
  centerG.setAttribute("role", "button");
  centerG.setAttribute("aria-label", "Responsabile — apri la scheda");
  const ce = document.createElementNS(SVGNS, "ellipse");
  ce.setAttribute("class", "node__shape");
  ce.setAttribute("cx", cx); ce.setAttribute("cy", cy);
  ce.setAttribute("rx", 96); ce.setAttribute("ry", 58);
  const cName = svgText(cx, cy - 6, "Sergio Grazioli", "node__label");
  const cSub = svgText(cx, cy + 14, "Responsabile", "node__sub");
  centerG.append(ce, cName, cSub);
  bindNav(centerG, "responsabile");
  nodesG.appendChild(centerG);

  // Nodi satellite disposti in cerchio.
  MAP_NODES.forEach((node, i) => {
    const ang = (-Math.PI / 2) + (i * 2 * Math.PI / MAP_NODES.length);
    const x = cx + R * Math.cos(ang);
    const y = cy + R * Math.sin(ang);

    const link = document.createElementNS(SVGNS, "line");
    link.setAttribute("class", "link");
    link.setAttribute("x1", cx); link.setAttribute("y1", cy);
    link.setAttribute("x2", x);  link.setAttribute("y2", y);
    link.dataset.for = node.id;
    linksG.appendChild(link);

    const g = document.createElementNS(SVGNS, "g");
    g.setAttribute("class", "node" + (node.focus ? " node--focus" : ""));
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", node.label + " — apri la sezione");
    const rect = document.createElementNS(SVGNS, "rect");
    rect.setAttribute("class", "node__shape");
    rect.setAttribute("x", x - nw / 2); rect.setAttribute("y", y - nh / 2);
    rect.setAttribute("width", nw); rect.setAttribute("height", nh);
    rect.setAttribute("rx", 6);
    g.appendChild(rect);
    appendWrappedLabel(g, node.label, x, y);

    // Accende il collegamento in hover/focus.
    const lit = on => link.classList.toggle("is-lit", on);
    g.addEventListener("mouseenter", () => lit(true));
    g.addEventListener("mouseleave", () => lit(false));
    g.addEventListener("focus", () => lit(true));
    g.addEventListener("blur", () => lit(false));

    bindNav(g, node.id);
    nodesG.appendChild(g);
  });
}

function svgText(x, y, txt, cls) {
  const t = document.createElementNS(SVGNS, "text");
  t.setAttribute("x", x); t.setAttribute("y", y);
  t.setAttribute("class", cls);
  t.textContent = txt;
  return t;
}

// Manda a capo le etichette lunghe (due parole) su due righe.
function appendWrappedLabel(g, label, x, y) {
  const t = document.createElementNS(SVGNS, "text");
  t.setAttribute("class", "node__label");
  t.setAttribute("x", x);
  if (label.includes(" ") && label.length > 9) {
    const [a, ...rest] = label.split(" ");
    t.setAttribute("y", y - 7);
    const l1 = document.createElementNS(SVGNS, "tspan");
    l1.setAttribute("x", x); l1.textContent = a;
    const l2 = document.createElementNS(SVGNS, "tspan");
    l2.setAttribute("x", x); l2.setAttribute("dy", "16"); l2.textContent = rest.join(" ");
    t.append(l1, l2);
  } else {
    t.setAttribute("y", y);
    t.textContent = label;
  }
  g.appendChild(t);
}

// Collega un elemento (nodo mappa) alla navigazione verso una sezione.
function bindNav(node, targetId) {
  const go = () => goToSection(targetId);
  node.addEventListener("click", go);
  node.addEventListener("keydown", ev => {
    if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(); }
  });
}

function goToSection(id) {
  const target = document.getElementById(id);
  if (!target) return;
  if (document.body.classList.contains("mode-presentazione")) {
    const idx = SLIDES.indexOf(target);
    if (idx >= 0) showSlide(idx);
  } else {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/* ---------- Scheda responsabile ---------- */
function renderCentrale(c) {
  const wrap = $("#scheda-centrale");
  wrap.append(
    el("h3", "scheda__nome", c.nome),
    el("p", "scheda__ruolo", c.ruolo)
  );
  const grid = el("div", "scheda__grid");
  const rows = [
    ["Ambito", c.ambito],
    ["Sede", c.sede],
    ["Collocazione", c.collocazione],
    ["Dimensione servizio", c.dimensione],
    ["Sintesi ruolo", c.sintesi]
  ];
  rows.forEach(([k, v]) => {
    const cell = el("div");
    cell.append(el("p", "scheda__k", k), el("p", "scheda__v", v));
    grid.appendChild(cell);
  });
  wrap.appendChild(grid);
}

/* ---------- Cosa fa (card espandibili) ---------- */
function renderCosaFa(items) {
  const box = $("#cards-cosafa");
  items.forEach(it => {
    const card = el("button", "card");
    card.type = "button";
    card.setAttribute("aria-expanded", "false");

    const title = el("h3", "card__title");
    title.append(el("span", null, it.titolo), el("span", "card__toggle", "+"));

    const desc = el("p", "card__desc details", it.descrizione);

    const why = el("p", "card__why");
    why.append(el("span", "card__why-k", "Perché è importante"), document.createTextNode(it.perche));

    card.append(title, desc, why);
    card.addEventListener("click", () => {
      const open = card.classList.toggle("is-open");
      card.setAttribute("aria-expanded", String(open));
    });
    box.appendChild(card);
  });
}

/* ---------- Dimensione e componenti ---------- */
function renderComponenti(comp) {
  $("#componenti-nota").textContent = comp.nota;
  const list = $("#roster");
  comp.elenco.forEach(nome => {
    const li = el("li", null, nome);
    if (nome === "Sergio Grazioli") li.classList.add("is-lead");
    list.appendChild(li);
  });
  $("#componenti-alert").textContent = comp.alert;
}

/* ---------- Dove si trova ---------- */
function renderDove(d) {
  const dl = $("#dove-list");
  const rows = [
    ["Sede", d.sede], ["Palazzo", d.palazzo], ["Città", d.citta],
    ["Collocazione", d.collocazione], ["Stanza", d.stanza]
  ];
  rows.forEach(([k, v]) => {
    dl.append(el("dt", null, k), el("dd", null, v));
  });
  const trail = $("#dove-percorso");
  d.percorso.forEach((step, i) => {
    if (i) trail.appendChild(el("span", "sep", "›"));
    trail.appendChild(el("span", null, step));
  });
}

/* ---------- Dipendenze ---------- */
function renderDipendenze(dep) {
  $("#dipendenze-intro").textContent = dep.intro;
  const cols = $("#dipendenze-cols");
  dep.gruppi.forEach(g => {
    const col = el("div", "col");
    const head = el("h3", "col__head");
    head.append(el("span", "col__key", g.chiave), document.createTextNode(g.titolo));
    const ul = el("ul");
    g.voci.forEach(v => ul.appendChild(el("li", null, v)));
    col.append(head, ul);
    cols.appendChild(col);
  });
}

/* ---------- Stakeholder ---------- */
function renderStakeholder(stk) {
  const orbit = $("#stakeholder-orbit");
  const make = (kind, label, voci) => {
    const g = el("div", "orbit__group");
    g.dataset.kind = kind;
    g.appendChild(el("p", "orbit__label", label));
    const tags = el("div", "orbit__tags");
    voci.forEach(v => tags.appendChild(el("span", "tag", v)));
    g.appendChild(tags);
    return g;
  };
  orbit.append(
    make("interni", "Interni", stk.interni),
    make("esterni", "Esterni", stk.esterni)
  );

  $$("#stakeholder .chip").forEach(chip => {
    chip.addEventListener("click", () => {
      $$("#stakeholder .chip").forEach(c => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      const sel = chip.dataset.stk;
      $$(".orbit__group", orbit).forEach(g => {
        g.classList.toggle("is-dim", sel !== "tutti" && g.dataset.kind !== sel);
      });
    });
  });
}

/* ---------- Punti delicati ---------- */
function renderPuntiDelicati(punti, aree) {
  // Costruisce i filtri per area.
  const bar = $("#filtro-aree");
  aree.forEach(a => {
    const b = el("button", "chip", a.label);
    b.dataset.area = a.id;
    bar.appendChild(b);
  });

  const box = $("#cards-punti");
  punti.forEach(p => {
    const card = el("article", "risk");
    card.id = "risk-" + p.id;
    card.dataset.aree = p.aree.join(" ");

    const head = el("div", "risk__head");
    head.append(el("span", "risk__tag", p.id), el("h3", "risk__title", p.titolo));

    const desc = el("p", "risk__row details");
    desc.append(el("span", "risk__k", "Descrizione"), document.createTextNode(p.descrizione));

    const punto = el("p", "risk__row");
    punto.append(el("span", "risk__k", "Punto delicato"), document.createTextNode(p.punto));

    const soft = el("p", "risk__row risk__soft");
    soft.append(el("span", "risk__k", "Soft skill richiesta"), document.createTextNode(p.softSkill));

    const areas = el("div", "risk__areas");
    p.aree.forEach(a => {
      const label = (aree.find(x => x.id === a) || {}).label || a;
      areas.appendChild(el("span", "risk__area", label));
    });

    card.append(head, desc, punto, soft, areas);
    box.appendChild(card);
  });

  // Filtro per area.
  $$("#filtro-aree .chip").forEach(chip => {
    chip.addEventListener("click", () => {
      $$("#filtro-aree .chip").forEach(c => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      const sel = chip.dataset.area;
      $$(".risk", box).forEach(card => {
        const show = sel === "tutte" || card.dataset.aree.split(" ").includes(sel);
        card.style.display = show ? "" : "none";
      });
    });
  });
}

/* ---------- Soft skills (matrice) ---------- */
function renderSoftSkills(skills) {
  const box = $("#matrix");
  skills.forEach(s => {
    const cell = el("div", "skill");
    cell.append(el("h3", "skill__name", s.nome));
    const links = el("div", "skill__links");
    s.criticita.forEach(letter => {
      const a = el("a", null, letter);
      a.href = "#risk-" + letter;
      a.title = "Vai alla criticità " + letter;
      a.addEventListener("click", ev => {
        ev.preventDefault();
        flashCard("risk-" + letter);
      });
      links.appendChild(a);
    });
    cell.append(links);
    box.appendChild(cell);
  });
}

function flashCard(id) {
  goToSection("punti-delicati");
  const card = document.getElementById(id);
  if (!card) return;
  // In modalità normale scorre fino alla card e la evidenzia brevemente.
  if (!document.body.classList.contains("mode-presentazione")) {
    card.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  card.animate(
    [{ boxShadow: "0 0 0 3px #a85e18" }, { boxShadow: "0 0 0 0 rgba(168,94,24,0)" }],
    { duration: 1200, easing: "ease-out" }
  );
}

/* ---------- Chiusura ---------- */
function renderChiusura(txt) { $("#closing").textContent = txt; }

/* ---------- Navigazione laterale (scrollspy) ---------- */
function buildSidenav() {
  const list = $("#sidenav-list");
  $$(".section[data-nav]").forEach((sec, i) => {
    const li = el("li");
    const a = el("a");
    a.href = "#" + sec.id;
    a.dataset.target = sec.id;
    a.append(
      el("span", "sidenav__num", String(i).padStart(2, "0")),
      el("span", null, sec.dataset.nav)
    );
    a.addEventListener("click", ev => { ev.preventDefault(); goToSection(sec.id); });
    li.appendChild(a);
    list.appendChild(li);
  });
}

function setupScrollspy() {
  const links = $$("#sidenav-list a");
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.toggle("is-current", l.dataset.target === e.target.id));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
  $$(".section[data-nav]").forEach(s => obs.observe(s));
}

/* ---------- Controlli: Sintesi/Dettagli + Presentazione ---------- */
let SLIDES = [];
let slideIndex = 0;

function setupControls() {
  const bS = $("#btn-sintesi"), bD = $("#btn-dettagli");
  bS.addEventListener("click", () => setDettaglio(false, bS, bD));
  bD.addEventListener("click", () => setDettaglio(true, bS, bD));

  SLIDES = $$(".section");
  $("#btn-presentazione").addEventListener("click", togglePresentazione);
  $("#pres-prev").addEventListener("click", () => showSlide(slideIndex - 1));
  $("#pres-next").addEventListener("click", () => showSlide(slideIndex + 1));
  $("#pres-exit").addEventListener("click", () => togglePresentazione(false));

  document.addEventListener("keydown", ev => {
    if (!document.body.classList.contains("mode-presentazione")) return;
    if (ev.key === "ArrowRight") showSlide(slideIndex + 1);
    if (ev.key === "ArrowLeft") showSlide(slideIndex - 1);
    if (ev.key === "Escape") togglePresentazione(false);
  });
}

function setDettaglio(on, bS, bD) {
  document.body.classList.toggle("mode-sintesi", !on);
  bS.classList.toggle("is-active", !on); bS.setAttribute("aria-pressed", String(!on));
  bD.classList.toggle("is-active", on);  bD.setAttribute("aria-pressed", String(on));
}

function togglePresentazione(force) {
  const active = typeof force === "boolean"
    ? force
    : !document.body.classList.contains("mode-presentazione");
  document.body.classList.toggle("mode-presentazione", active);
  $("#presenter").hidden = !active;
  $("#btn-presentazione").setAttribute("aria-pressed", String(active));
  if (active) showSlide(0);
  else SLIDES.forEach(s => s.classList.remove("is-current-slide"));
}

function showSlide(i) {
  slideIndex = Math.max(0, Math.min(i, SLIDES.length - 1));
  SLIDES.forEach((s, k) => s.classList.toggle("is-current-slide", k === slideIndex));
  $("#pres-count").textContent = (slideIndex + 1) + " / " + SLIDES.length;
  window.scrollTo({ top: 0, behavior: "auto" });
}
