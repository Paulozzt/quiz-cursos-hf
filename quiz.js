// Quiz HF · ¿Qué curso te conviene? — MVP (React 18 + htm, sin build). CATALOGO lo inyecta build.py.
(function () {
  const { useState, useEffect, useMemo } = React;
  const html = htm.bind(React.createElement);

  // ---------------- AJUSTES ----------------
  const AJUSTES = {
    // Formulario de regalo (abajo del resultado): alta en la audiencia "High Fitness" de Mailchimp
    mailchimp: {
      host: "cursoshighfitness.us2.list-manage.com", u: "b54a9047683fdd2dd9a6ebfe1", id: "b439c37379",
      // Etiquetas de la audiencia High Fitness (IDs creados el 01/12/2026): origen + interés según el área elegida
      tags: { origen: 1962649, musculo: 1962650, grupal: 1962651, rend: 1962652, esp: 1962653, nutri: 1962654, mov: 1962655 },
    },
    webhook: "", // opcional: URL que además recibe {nombre, email, respuestas, recomendados}
    utm: "utm_source=quiz&utm_medium=landing&utm_campaign=quiz-cursos-2027",
    // Promo: se muestra solo entre esas fechas (hora Argentina)
    promo: { desde: "2026-12-09", hasta: "2026-12-28", texto: "20% OFF con el cupón NAVIDADHF + hasta 6 cuotas sin interés (Argentina)" },
  };

  const C = window.HF_CATALOGO || {};

  // Nombres cortos para las tarjetas (el título de Woo es largo)
  const NOMBRE = {
    14686: "Personal Trainer e Instructor de Musculación", 17419: "Especialista en Fuerza", 17415: "Entrenamiento para las Fuerzas",
    23625: "Armado de Rutinas y Nutrición", 21425: "Instructorado GAP: Glúteos, Abdomen y Piernas", 47567: "Kettlebell Nivel 1: Monitor en Pesas Rusas",
    47820: "Kettlebell Nivel 2: Coach en Pesas Rusas", 22584: "Del Gimnasio al Campo", 34664: "Bolsa y Manoplas (masterclass)",
    35379: "Fútbol: Ciclo de Masterclass", 22633: "Running: Entrenamiento, Programación y Técnica", 15659: "Entrenamiento Infanto Juvenil (workshop)",
    32964: "Entrenamiento y Nutrición en el Embarazo", 15704: "Masterclass Dolor y Lesiones", 15944: "Síndrome Metabólico y Obesidad",
    18240: "Enfermedades Metabólicas: Obesidad, Diabetes e Hipertensión", 32782: "Webinar Pull Up, Handstand y Pistol", 22052: "Taller de Snatch (Arranque)",
    27479: "Anatomía y Biomecánica para el Gimnasio", 39269: "Especialista en Entrenamiento Inteligente", 34654: "Sentadilla y Peso Muerto",
    16931: "Guía Pectoral y Tríceps", 52428: "Manual: Guía Práctica de Entrenamiento Funcional", 51318: "Manual: Cómo dar una Clase de Híbrido HRX",
    16935: "Guía de Entrenamiento de Glúteos", 16918: "Guía: Entrenamiento Físico para Deportes de Combate", 15826: "Libro: Policías, Militares y Bomberos",
    52437: "Manual: Preparación Física para Bomberos", 34517: "Libro HF Woman", 16926: "Guía: Estrés en la Mujer", 15072: "Libro HF Adults",
    15076: "Libro HF Kids", 52431: "Manual: Entrenamiento para Niños", 44720: "Libro: Ejercicio Clínico", 15810: "Libro: Nutrición para Entrenadores",
    46342: "Libro: Movilidad Integral", 15062: "Fuerza e Hipertrofia: el Cómo y Qué", 17082: "Mecanismos y Prescripción de la Fuerza e Hipertrofia",
    15719: "Introducción a la Nutrición para Entrenadores", 23835: "Workshops de Entrenamiento Híbrido + HRX", 15713: "Adultos Mayores: la Fuerza es Salud",
    15737: "Levantamiento de Pesas Aplicado al Deporte", 33925: "Zona Media para Deportes de Combate",
  };
  const nombre = (id) => NOMBRE[id] || (C[id] && C[id].t) || "";

  // ---------------- TEMAS: qué producto sale por largo ----------------
  // corto = masterclass/workshop/taller · medio = especialista · largo = formación completa · manual = libro/guía
  const TEMAS = {
    "musculo-estetica": { n: "estética y masa muscular", corto: [15044], medio: [15923], largo: [14686], manual: [16935, 16931], cerca: "musculo-rutinas" },
    "musculo-fuerza": { n: "fuerza", corto: [15062, 17082], medio: [17419, 39269], largo: [14686], manual: [], cerca: "tecnica" },
    "musculo-rutinas": { n: "rutinas y pérdida de grasa", corto: [15719], medio: [23625], largo: [14686], manual: [15810], cerca: "nutri-basico" },
    "grupal-funcional": { n: "clases de funcional", corto: [35400], medio: [], largo: [], manual: [52428], cerca: "grupal-gap" },
    "grupal-hibrido": { n: "entrenamiento híbrido", corto: [23835], medio: [40643], largo: [], manual: [51318, 40740], cerca: "grupal-funcional" },
    "grupal-gap": { n: "glúteos, abdomen y piernas", corto: [], medio: [21425], largo: [], manual: [16935], cerca: "grupal-funcional" },
    "grupal-kettlebell": { n: "kettlebells", corto: [15731], medio: [47567, 47820], largo: [], manual: [], cerca: "grupal-funcional" },
    "rend-general": { n: "preparación física", corto: [15737], medio: [25270, 22584, 50171], largo: [20430], manual: [], cerca: "musculo-fuerza", primero: 25270 }, // Paulo 01/12: la ideal es PF desde Cero; el Diplomado, como alternativa
    "rend-combate": { n: "deportes de combate", corto: [33925, 34664], medio: [], largo: [32653], manual: [16918], cerca: "rend-general" },
    "rend-futbol": { n: "fútbol", corto: [35379], medio: [], largo: [], manual: [], cerca: "rend-general" },
    "rend-running": { n: "running", corto: [22633], medio: [], largo: [], manual: [], cerca: "rend-general" },
    "rend-fuerzas": { n: "fuerzas de seguridad", corto: [], medio: [17415], largo: [], manual: [15826, 52437], cerca: "rend-general" },
    "esp-mujer": { n: "entrenamiento en la mujer", corto: [], medio: [42253, 50667], largo: [], manual: [34517, 16926], cerca: "esp-embarazo" },
    "esp-mayores": { n: "adultos mayores", corto: [15713], medio: [], largo: [], manual: [15072], cerca: "esp-dolor" },
    "esp-ninos": { n: "niños y adolescentes", corto: [15659], medio: [15939], largo: [], manual: [15076, 52431], cerca: "rend-general" },
    "esp-embarazo": { n: "embarazo y posparto", corto: [15947, 32964], medio: [50667], largo: [], manual: [], cerca: "esp-mujer" },
    "esp-dolor": { n: "dolor y lesiones", corto: [15704], medio: [51186], largo: [], manual: [44720], cerca: "mov-movilidad" },
    "esp-metabolico": { n: "sobrepeso y diabetes", corto: [15944, 18240], medio: [], largo: [], manual: [], cerca: "musculo-rutinas" },
    "nutri-completa": { n: "nutrición", corto: [], medio: [23625], largo: [18293], manual: [15810], cerca: "nutri-suple" },
    "nutri-basico": { n: "nutrición básica", corto: [15719, 15751], medio: [], largo: [], manual: [15810], cerca: "musculo-rutinas" },
    "nutri-suple": { n: "suplementación", corto: [19826], medio: [], largo: [], manual: [], cerca: "nutri-basico" },
    "mov-movilidad": { n: "movilidad y flexibilidad", corto: [15674], medio: [20918], largo: [], manual: [46342], cerca: "mov-core" },
    "mov-core": { n: "core", corto: [15696, 15773], medio: [], largo: [], manual: [], cerca: "mov-movilidad" },
    "mov-calistenia": { n: "calistenia", corto: [32782], medio: [], largo: [14864], manual: [], cerca: "mov-core" },
    tecnica: { n: "técnica de los grandes levantamientos", corto: [34654, 15737], medio: [39269, 22052], largo: [], manual: [], cerca: "musculo-fuerza" },
  };
  const LARGOS = new Set([14686, 20430, 18293, 32653, 14864]);
  const PT = 14686;

  // ---------------- PREGUNTAS ----------------
  const AREAS = {
    musculo: { q: "¿Qué buscás más?", ops: [["musculo-estetica", "Estética y masa muscular"], ["musculo-fuerza", "Más fuerza"], ["musculo-rutinas", "Armar rutinas y bajar grasa"], ["tecnica", "Técnica: sentadilla, peso muerto, levantamientos"]] },
    grupal: { q: "¿Qué tipo de clase?", ops: [["grupal-funcional", "Funcional"], ["grupal-hibrido", "Híbrido o crosstraining"], ["grupal-gap", "Glúteos, abdomen y piernas"], ["grupal-kettlebell", "Con kettlebells"]] },
    rend: { q: "¿Con quién?", ops: [["rend-general", "Deportistas en general"], ["rend-combate", "Deportes de combate"], ["rend-futbol", "Fútbol"], ["rend-running", "Running"], ["rend-fuerzas", "Policía, militares o bomberos"]] },
    esp: { q: "¿A quién?", ops: [["esp-mujer", "Mujeres"], ["esp-mayores", "Adultos mayores"], ["esp-ninos", "Niños y adolescentes"], ["esp-embarazo", "Embarazo y posparto"], ["esp-dolor", "Personas con dolor o lesiones"], ["esp-metabolico", "Sobrepeso o diabetes"]] },
    nutri: { q: "¿Qué querés de la nutrición?", ops: [["nutri-completa", "Una formación completa"], ["nutri-basico", "Lo básico para entrenar mejor"], ["nutri-suple", "Suplementación"]] },
    mov: { q: "¿Qué te interesa?", ops: [["mov-movilidad", "Movilidad y flexibilidad"], ["mov-core", "Core"], ["mov-calistenia", "Calistenia: dominadas, parada de manos"], ["tecnica", "Técnica de los grandes levantamientos"]] },
  };

  const PREGUNTAS = [
    { k: "perfil", q: "¿Cómo te describís hoy?", ops: [["A", "Entreno y quiero aprender más"], ["B", "Quiero empezar a trabajar de entrenador"], ["C", "Ya trabajo como entrenador o instructor"], ["D", "Soy profe de Educación Física o estudio la carrera"]] },
    { k: "area", q: "¿Qué te gustaría lograr en 2027?", ops: [["musculo", "Ganar músculo y fuerza (o que mis alumnos lo logren)"], ["grupal", "Dar clases grupales que funcionen"], ["rend", "Mejorar el rendimiento deportivo"], ["esp", "Entrenar a personas con necesidades especiales"], ["nutri", "Entender la nutrición"], ["mov", "Moverme mejor: movilidad, core y técnica"]] },
    { k: "tema", dinamica: true },
    { k: "tiempo", q: "¿Cuánto tiempo real tenés por semana para estudiar?", ops: [["t1", "Menos de 2 horas"], ["t2", "Entre 2 y 5 horas"], ["t3", "Más de 5 horas"]] },
    { k: "prioridad", q: "¿Qué te importa más?", ops: [["cert", "Tener una certificación"], ["ya", "Aplicarlo ya en mi entrenamiento o mis clases"], ["dif", "Diferenciarme y cobrar más"], ["ritmo", "Aprender a mi ritmo, sin presión"]] },
  ];

  // ---------------- MOTOR DE RECOMENDACIÓN ----------------
  // Perfil × tiempo -> los dos "largos" que se buscan (en orden)
  const REGLA = {
    A: { t1: ["corto", "manual"], t2: ["medio", "corto"], t3: ["medio", "medio"] },
    B: { t1: ["pt", "corto"], t2: ["pt", "medio"], t3: ["pt", "medio"] },
    C: { t1: ["corto", "manual"], t2: ["medio", "corto"], t3: ["largo", "medio"] },
    D: { t1: ["medio", "corto"], t2: ["medio", "largo"], t3: ["largo", "medio"] },
  };
  const VECINOS = { corto: ["corto", "medio", "manual"], medio: ["medio", "corto", "largo"], largo: ["largo", "medio"], manual: ["manual", "corto"] };

  function buscar(tema, largos, usados, perfil) {
    const T = TEMAS[tema];
    for (const l of largos) {
      for (const id of T[l] || []) {
        if (usados.has(id) || !C[id]) continue;
        if (perfil === "A" && LARGOS.has(id)) continue; // a quien solo entrena, nunca una formación de 180 clases
        if ((perfil === "C" || perfil === "D") && id === PT) continue; // ya trabajan: el PT no es su próximo paso
        return { id, largo: l, tema };
      }
    }
    return null;
  }

  function recomendar(r) {
    const usados = new Set();
    const [l1, l2] = REGLA[r.perfil][r.tiempo];
    const cerca = TEMAS[r.tema].cerca;
    const out = [];
    // 1ª opción: siempre del tema elegido (el largo pedido o el más cercano)
    let a = l1 === "pt" ? { id: PT, largo: "pt", tema: r.tema } : buscar(r.tema, VECINOS[l1], usados, r.perfil) || buscar(cerca, VECINOS[l1], usados, r.perfil);
    if (!a) a = { id: 27479, largo: "medio", tema: r.tema };
    usados.add(a.id);
    out.push(a);
    // 2ª opción: el largo pedido en el tema; si no hay, el mismo largo en un tema cercano; después los vecinos
    let b = buscar(r.tema, [l2], usados, r.perfil) || buscar(cerca, [l2], usados, r.perfil) ||
      buscar(r.tema, VECINOS[l2], usados, r.perfil) || buscar(cerca, VECINOS[l2], usados, r.perfil);
    if (!b) b = { id: 27479, largo: "medio", tema: r.tema };
    if (b.tema !== r.tema) b.cercano = true;
    out.push(b);
    // Tema con un curso fijo como opción ideal (ej.: Preparación Física desde Cero); lo que salía primero pasa a alternativa
    const fijo = TEMAS[r.tema].primero;
    if (fijo && r.perfil !== "B" && out[0].id !== fijo) {
      if (out[1].id === fijo) out.reverse();
      else { out[1] = { ...out[0], cercano: false }; out[0] = { id: fijo, largo: "medio", tema: r.tema }; }
      return out;
    }
    // "aplicarlo ya": si la ideal es una formación larga, va primero la más corta
    if (r.prioridad === "ya" && LARGOS.has(out[0].id) && r.perfil !== "B") out.reverse();
    return out;
  }

  const POR_QUE = {
    pt: "La base para trabajar en un gimnasio: sala, rutinas y cómo enseñar. Es el primer paso de casi todos los que viven de esto.",
    corto: "Corto y al grano: lo terminás en pocos días y lo aplicás en tu próximo entrenamiento.",
    medio: "El curso de especialista del tema: te da el método completo, de punta a punta.",
    largo: "La formación completa. Con el tiempo que tenés, podés ir a fondo y salir con otro nivel.",
    manual: "Para tener a mano en el gimnasio y aplicar desde hoy, a un precio chico.",
  };
  const INTRO = {
    t1: "Con menos de 2 horas por semana, lo mejor es algo concreto que puedas terminar.",
    t2: "Con 2 a 5 horas por semana te da para un curso completo a tu ritmo.",
    t3: "Con más de 5 horas por semana podés apuntar alto.",
  };
  const CIERRE = {
    cert: "Los cursos incluyen certificado.",
    ya: "Elegimos lo que podés aplicar primero.",
    dif: "Especializarte es lo que te separa del resto.",
    ritmo: "Todo es 100% online: avanzás cuando puedas.",
  };

  // ---------------- UI ----------------
  const conUtm = (url) => url + (url.includes("?") ? "&" : "?") + AJUSTES.utm;
  const promoActiva = () => {
    const hoy = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Argentina/Buenos_Aires" }));
    const d = (s, fin) => new Date(s + (fin ? "T23:59:59" : "T00:00:00"));
    return AJUSTES.promo && hoy >= d(AJUSTES.promo.desde) && hoy <= d(AJUSTES.promo.hasta, true);
  };
  const track = (ev, data) => {
    try { window.fbq && window.fbq(["Lead", "ViewContent"].includes(ev) ? "track" : "trackCustom", ev, data || {}); } catch (e) {}
    try { (window.dataLayer = window.dataLayer || []).push({ event: "quiz_" + ev, ...(data || {}) }); } catch (e) {}
  };

  // Alta en Mailchimp: el mismo POST que hace un formulario embebido de Mailchimp, pero dentro de un
  // iframe oculto para no salir de la página. (El viejo endpoint JSONP "post-json" ya no responde.)
  function suscribir({ nombre, email, area }) {
    return new Promise((ok) => {
      const m = AJUSTES.mailchimp;
      const nom = "hfq_mc_" + Date.now();
      const ifr = document.createElement("iframe");
      ifr.name = nom; ifr.style.display = "none"; ifr.setAttribute("aria-hidden", "true");
      const form = document.createElement("form");
      form.method = "POST"; form.target = nom; form.style.display = "none";
      form.action = `https://${m.host}/subscribe/post?u=${m.u}&id=${m.id}`;
      const campos = { EMAIL: email, FNAME: nombre, ["b_" + m.u + "_" + m.id]: "" };
      campos.tags = [m.tags.origen, m.tags[area]].filter(Boolean).join(","); // quiz-cursos-2027 + interes-<área>
      for (const [k, v] of Object.entries(campos)) { const i = document.createElement("input"); i.type = "hidden"; i.name = k; i.value = v; form.appendChild(i); }
      document.body.appendChild(ifr); document.body.appendChild(form);
      let listo = false;
      const fin = () => { if (listo) return; listo = true; ok(); setTimeout(() => { form.remove(); ifr.remove(); }, 4000); };
      ifr.addEventListener("load", fin);
      setTimeout(fin, 2500);
      form.submit();
    });
  }

  const Logo = () => html`<div className="flex items-center gap-2"><span className="hfq-logo">HF</span><span className="text-[13px] tracking-[3px] text-white/60 uppercase font-bold">High Fitness</span></div>`;

  const Barra = ({ paso, total }) => html`
    <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
      <div className="h-full bg-hf rounded-full transition-all duration-300" style=${{ width: `${(paso / total) * 100}%` }}></div>
    </div>`;

  // Inicio: el dolor es "no sé qué curso hacer". Las dudas flotando lo muestran antes de leer.
  const DUDAS = ["¿Personal Trainer?", "¿Fuerza?", "¿Hipertrofia?", "¿Funcional?", "¿Nutrición?", "¿Preparación física?", "¿Híbrido?", "¿Movilidad?"];
  function Inicio({ onStart }) {
    return html`<div className="hfq-pantalla">
      <${Logo} />
      <div className="hfq-dudas" aria-hidden="true">
        ${DUDAS.map((d, i) => html`<span key=${d} className=${"hfq-duda hfq-d" + i}>${d}</span>`)}
      </div>
      <h1 className="font-anton uppercase leading-[.95] text-[42px] sm:text-[56px]">Querés formarte <span className="text-hf">y no sabés por dónde empezar</span></h1>
      <p className="mt-4 text-white/80 text-[17px] leading-snug">Hay demasiados cursos y elegir mal es perder tiempo y plata.</p>
      <p className="mt-2 text-white/80 text-[17px] leading-snug">Respondé 5 preguntas y te decimos <b className="text-white">cuál te conviene a vos</b>, según lo que querés lograr y el tiempo que tenés.</p>
      <button className="hfq-btn mt-7" onClick=${onStart}>Descubrir mi curso</button>
      <p className="mt-3 text-[13px] text-white/50">Un minuto. Sin registrarte. Ves el resultado al toque.</p>
    </div>`;
  }

  function Pregunta({ preg, paso, total, valor, onElegir, onVolver }) {
    return html`<div className="hfq-pantalla">
      <div className="flex items-center gap-3">
        <button className="hfq-volver" onClick=${onVolver} aria-label="Volver">←</button>
        <${Barra} paso=${paso} total=${total} />
        <span className="text-[13px] text-white/50 tabular-nums">${paso}/${total}</span>
      </div>
      <h2 className="mt-8 font-anton uppercase text-[32px] sm:text-[40px] leading-[1]">${preg.q}</h2>
      <div className="mt-6 flex flex-col gap-3">
        ${preg.ops.map(([k, t]) => html`<button key=${k} className=${"hfq-op" + (valor === k ? " hfq-op-on" : "")} onClick=${() => onElegir(k)}>${t}</button>`)}
      </div>
    </div>`;
  }

  const TIPO = { pt: "Formación completa", largo: "Formación completa", medio: "Curso de especialista", corto: "Masterclass o workshop", manual: "Manual digital" };

  function Tarjeta({ rec, etiqueta, destacada }) {
    const p = C[rec.id];
    if (!p) return null;
    const esManual = p.tipo === "manual";
    const chips = [TIPO[rec.largo] || (esManual ? "Manual digital" : "Curso online")];
    if (!esManual) chips.push("100% online");
    if (!esManual && p.clases >= 10 && rec.id !== 32782) chips.push(`${p.clases} clases`);
    if (!esManual && p.perm) chips.push("Acceso permanente");
    if (!esManual && p.cert) chips.push("Con certificado");
    if (esManual) chips.push("PDF para descargar");
    const porque = rec.cercano ? `Complementa lo que elegiste. ${POR_QUE[rec.largo] || ""}` : POR_QUE[rec.largo];
    return html`<article className=${"hfq-card" + (destacada ? " hfq-card-on" : "")}>
      <span className=${"hfq-tag" + (destacada ? "" : " hfq-tag-b")}>${etiqueta}</span>
      <a className=${"hfq-img" + (esManual ? " hfq-img-m" : "")} href=${conUtm(p.url)} target="_blank" rel="noopener">
        ${p.img ? html`<img src=${p.img} alt=${nombre(rec.id)} loading="lazy" />` : html`<div className="hfq-img-f font-anton uppercase">${nombre(rec.id)}</div>`}
      </a>
      <div className="hfq-cuerpo">
        <h3 className="font-anton uppercase text-[25px] leading-[1.05]">${nombre(rec.id)}</h3>
        ${p.b && html`<p className="mt-2 text-white text-[16px] leading-snug font-medium">${p.b}</p>`}
        <div className="hfq-chips">${chips.slice(0, 4).map((c) => html`<span key=${c} className="hfq-chip">${c}</span>`)}</div>
        <p className="hfq-porque"><b>Por qué a vos:</b> ${porque}</p>
        <a className=${destacada ? "hfq-btn" : "hfq-btn-b"} href=${conUtm(p.url)} target="_blank" rel="noopener"
          onClick=${() => track("ViewContent", { content_ids: [String(rec.id)], content_name: nombre(rec.id) })}>${esManual ? "Ver el manual" : "Ver el curso"}</a>
      </div>
    </article>`;
  }

  function Regalo({ r, recs }) {
    const [f, setF] = useState({ nombre: "", email: "" });
    const [estado, setEstado] = useState("");
    const [msg, setMsg] = useState("");
    const tema = TEMAS[r.tema].n;
    const enviar = async (e) => {
      e.preventDefault();
      if (!f.nombre.trim()) return setMsg("Poné tu nombre.");
      if (!/^\S+@\S+\.\S+$/.test(f.email)) return setMsg("Revisá el mail.");
      setEstado("enviando"); setMsg("");
      try {
        await suscribir({ ...f, area: r.area });
        setEstado("ok");
        track("Lead", { content_name: "quiz-cursos", tema: r.tema });
        if (AJUSTES.webhook) fetch(AJUSTES.webhook, { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...f, respuestas: r, recomendados: recs.map((x) => ({ id: x.id, nombre: nombre(x.id) })) }) }).catch(() => {});
      } catch (res) {
        setEstado("");
        const t = (res && res.msg) || "";
        setMsg(/already subscribed|ya est/i.test(t) ? "Ese mail ya está en nuestra lista. ¡Te va a llegar igual!" : "No pudimos anotarte. Probá de nuevo en un rato.");
      }
    };
    if (estado === "ok") return html`<div className="hfq-regalo"><h3 className="font-anton uppercase text-[28px] leading-none">¡Listo, ${f.nombre.split(" ")[0]}!</h3>
      <p className="mt-2 text-white/80">Revisá tu mail: te llega el material de regalo. Si no lo ves, mirá en Promociones o Spam.</p></div>`;
    const campo = (k, ph, type) => html`<input className="hfq-input" type=${type} placeholder=${ph} value=${f[k]} onInput=${(e) => setF({ ...f, [k]: e.target.value })} />`;
    return html`<form className="hfq-regalo" onSubmit=${enviar}>
      <p className="text-[12px] tracking-[2px] uppercase text-hf font-bold">Regalo</p>
      <h3 className="mt-1 font-anton uppercase text-[28px] sm:text-[32px] leading-[1]">¿Querés material extra gratis?</h3>
      <p className="mt-2 text-white/80 leading-snug">Dejanos tu mail y te mandamos contenido de regalo sobre ${tema}.</p>
      <div className="mt-4 flex flex-col sm:flex-row gap-3">${campo("nombre", "Tu nombre", "text")}${campo("email", "Tu mail", "email")}</div>
      ${msg && html`<p className="mt-2 text-[#ff8a80] text-[14px]">${msg}</p>`}
      <button className="hfq-btn mt-4" type="submit" disabled=${estado === "enviando"}>${estado === "enviando" ? "Enviando…" : "Quiero el regalo"}</button>
      <p className="mt-2 text-[12px] text-white/45">Te podés dar de baja cuando quieras.</p>
    </form>`;
  }

  function Resultado({ r, recs, onReiniciar }) {
    const t = TEMAS[r.tema];
    useEffect(() => { track("CompleteQuiz", { perfil: r.perfil, tema: r.tema, tiempo: r.tiempo }); }, []);
    return html`<div className="hfq-pantalla">
      <${Logo} />
      <h2 className="mt-6 font-anton uppercase text-[34px] sm:text-[44px] leading-[1]">Esto es lo que <span className="text-hf">te conviene</span></h2>
      <p className="mt-3 text-white/75 leading-snug">${INTRO[r.tiempo]} Para ${t.n}, estas son tus 2 opciones. ${CIERRE[r.prioridad] || ""}</p>
      ${promoActiva() && html`<div className="hfq-promo mt-5">${AJUSTES.promo.texto}. Hasta el ${AJUSTES.promo.hasta.split("-").reverse().slice(0, 2).join("/")}.</div>`}
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <${Tarjeta} rec=${recs[0]} etiqueta="Tu opción ideal" destacada=${true} />
        <${Tarjeta} rec=${recs[1]} etiqueta=${recs[1].cercano ? "Tu complemento" : "Tu alternativa"} />
      </div>
      <${Regalo} r=${r} recs=${recs} />
      <button className="mt-8 text-white/60 underline underline-offset-4 text-[14px] self-start" onClick=${onReiniciar}>Volver a hacer el quiz</button>
    </div>`;
  }

  function App() {
    const [paso, setPaso] = useState(-1); // -1 inicio · 0..4 preguntas · 5 resultado
    const [r, setR] = useState({});
    const total = PREGUNTAS.length;

    const preg = useMemo(() => {
      if (paso < 0 || paso >= total) return null;
      const p = PREGUNTAS[paso];
      if (!p.dinamica) return p;
      const a = AREAS[r.area];
      return { k: "tema", q: a.q, ops: a.ops };
    }, [paso, r.area]);

    const recs = useMemo(() => (r.perfil && r.tema && r.tiempo ? recomendar(r) : null), [r]);
    useEffect(() => { try { window.scrollTo({ top: document.getElementById("hf-quiz").offsetTop - 10, behavior: "smooth" }); } catch (e) {} }, [paso]);

    const elegir = (k) => {
      const nr = { ...r, [preg.k]: k };
      if (preg.k === "area" && r.area !== k) delete nr.tema;
      setR(nr);
      setTimeout(() => setPaso(paso + 1), 180);
    };

    let cuerpo;
    if (paso === -1) cuerpo = html`<${Inicio} onStart=${() => { track("StartQuiz"); setPaso(0); }} />`;
    else if (paso < total) cuerpo = html`<${Pregunta} preg=${preg} paso=${paso + 1} total=${total} valor=${r[preg.k]} onElegir=${elegir} onVolver=${() => setPaso(paso - 1)} />`;
    else cuerpo = html`<${Resultado} r=${r} recs=${recs} onReiniciar=${() => { setR({}); setPaso(-1); }} />`;

    return html`<div className="hfq-wrap"><div key=${paso} className="hfq-anim">${cuerpo}</div></div>`;
  }

  window.HFQ = { recomendar, TEMAS, AREAS, nombre }; // para pruebas
  ReactDOM.createRoot(document.getElementById("hf-quiz")).render(html`<${App} />`);
})();
