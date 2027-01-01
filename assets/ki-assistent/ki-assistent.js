/*
 * KI-Assistent für forcotech.com, silent-mode.com, esilent-schallhauben.com
 * Zwei stilisierte Avatare (Technik, Projektberatung), Text und Sprache über ElevenLabs Agents.
 *
 * Einbindung (vor </body>):
 *   <script type="module" src="/ki-assistent/ki-assistent.js"
 *           data-ki-assistent
 *           data-agent-id="agent_xxx"            (leer = Demo-Modus)
 *           data-voice-technik="voice_xxx"       (optional, sonst Standardstimme des Agenten)
 *           data-voice-beratung="voice_xxx"      (Stimmen-ID der zweiten Stimme)
 *           data-site="forcotech.com"
 *           data-accent="#d6202a"></script>
 */

const SCRIPT = document.querySelector('script[data-ki-assistent]');
const CFG = {
  agentId: SCRIPT?.dataset.agentId || '',
  voiceTechnik: SCRIPT?.dataset.voiceTechnik || '',
  voiceBeratung: SCRIPT?.dataset.voiceBeratung || '',
  site: SCRIPT?.dataset.site || location.hostname.replace(/^www\./, ''),
  accent: SCRIPT?.dataset.accent || '#d6202a',
  sdkUrl: new URL('./elevenlabs-client.js', import.meta.url).href,
  contact: 'info@forcotech.com',
};
const DEMO = !CFG.agentId;
const BRAND = { 'forcotech.com': 'ForCoTech', 'silent-mode.com': 'Silent-Mode', 'esilent-schallhauben.com': 'eSilent' }[CFG.site] || 'ForCoTech';

const LANGS = ['de', 'en', 'fr', 'it', 'es'];
const lang = (() => {
  const l = (document.documentElement.lang || navigator.language || 'de').slice(0, 2).toLowerCase();
  return LANGS.includes(l) ? l : 'en';
})();
const LANG_NAME = { de: 'Deutsch', en: 'English', fr: 'Français', it: 'Italiano', es: 'Español' };

const T = {
  de: {
    open: 'Fragen? KI-Assistent', label: 'KI-Assistent · Stimme und Bild KI-generiert',
    technik: 'Technik', beratung: 'Projektberatung', technikRole: 'Auslegung, Akustik, Luftführung', beratungRole: 'Passende Lösung, Ablauf, Anfrage',
    placeholder: 'Ihre Frage …', send: 'Senden', mic: 'Sprechen', stop: 'Beenden', close: 'Schließen',
    hiTechnik: `Hallo, ich bin der KI-Assistent für Technik bei ${BRAND}. Ich erkläre Ihnen, wie unsere Schallhauben ausgelegt werden – Akustik, Luftführung, Bauweise. Verbindliche Auslegungen und Preise erhalten Sie von unserem Team.`,
    hiBeratung: `Hallo, ich bin der KI-Assistent für Projektberatung bei ${BRAND}. Ich zeige Ihnen, welche Lösung zu Ihrem Projekt passt und wie Sie schnell zu Ihrem Angebot kommen.`,
    consentTitle: 'Spracheingabe', consent: 'Für die Spracheingabe wird Ihre Stimme an unseren Dienstleister ElevenLabs übertragen, um sie in Text umzuwandeln. Es wird keine Aufnahme gespeichert. Einverstanden?',
    yes: 'Einverstanden', no: 'Lieber schreiben', listening: 'Ich höre zu …', speaking: 'spricht …', connecting: 'Verbinde …',
    privacy: 'Datenschutz', demo: 'Demo – noch nicht mit dem KI-Dienst verbunden', error: 'Verbindung fehlgeschlagen. Bitte schreiben Sie uns an',
    voiceDemo: 'Die Spracheingabe funktioniert, sobald der Assistent verbunden ist.',
  },
  en: {
    open: 'Questions? AI assistant', label: 'AI assistant · AI-generated voice and image',
    technik: 'Engineering', beratung: 'Project advice', technikRole: 'Design, acoustics, airflow', beratungRole: 'Right solution, process, enquiry',
    placeholder: 'Your question …', send: 'Send', mic: 'Speak', stop: 'Stop', close: 'Close',
    hiTechnik: `Hello, I'm the AI engineering assistant at ${BRAND}. I'll explain how our acoustic enclosures are designed – acoustics, airflow, construction. Binding designs and prices come from our team.`,
    hiBeratung: `Hello, I'm the AI project assistant at ${BRAND}. I'll show you which solution fits your project and how to get your quote quickly.`,
    consentTitle: 'Voice input', consent: 'For voice input, your voice is sent to our service provider ElevenLabs to convert it into text. No recording is stored. Do you agree?',
    yes: 'Agree', no: "I'll type", listening: 'Listening …', speaking: 'speaking …', connecting: 'Connecting …',
    privacy: 'Privacy', demo: 'Demo – not yet connected to the AI service', error: 'Connection failed. Please write to us at',
    voiceDemo: 'Voice input will work once the assistant is connected.',
  },
  fr: {
    open: 'Des questions ? Assistant IA', label: 'Assistant IA · voix et image générées par IA',
    technik: 'Technique', beratung: 'Conseil projet', technikRole: 'Dimensionnement, acoustique, flux d’air', beratungRole: 'Bonne solution, démarche, demande',
    placeholder: 'Votre question …', send: 'Envoyer', mic: 'Parler', stop: 'Arrêter', close: 'Fermer',
    hiTechnik: `Bonjour, je suis l’assistant IA technique de ${BRAND}. Je vous explique comment nos caissons acoustiques sont conçus – acoustique, flux d’air, construction. Les dimensionnements et prix fermes viennent de notre équipe.`,
    hiBeratung: `Bonjour, je suis l’assistant IA conseil projet de ${BRAND}. Je vous montre quelle solution convient à votre projet et comment obtenir rapidement votre offre.`,
    consentTitle: 'Saisie vocale', consent: 'Pour la saisie vocale, votre voix est transmise à notre prestataire ElevenLabs pour être convertie en texte. Aucun enregistrement n’est conservé. Êtes-vous d’accord ?',
    yes: "D'accord", no: 'Je préfère écrire', listening: "J'écoute …", speaking: 'parle …', connecting: 'Connexion …',
    privacy: 'Confidentialité', demo: 'Démo – pas encore connecté au service IA', error: 'Échec de connexion. Écrivez-nous à',
    voiceDemo: "La saisie vocale fonctionnera dès que l'assistant sera connecté.",
  },
  it: {
    open: 'Domande? Assistente IA', label: 'Assistente IA · voce e immagine generate da IA',
    technik: 'Tecnica', beratung: 'Consulenza progetto', technikRole: 'Progettazione, acustica, flussi d’aria', beratungRole: 'Soluzione giusta, procedura, richiesta',
    placeholder: 'La sua domanda …', send: 'Invia', mic: 'Parla', stop: 'Termina', close: 'Chiudi',
    hiTechnik: `Buongiorno, sono l’assistente IA tecnico di ${BRAND}. Le spiego come vengono progettate le nostre cabine insonorizzanti – acustica, flussi d’aria, costruzione. Progetti e prezzi vincolanti li riceve dal nostro team.`,
    hiBeratung: `Buongiorno, sono l’assistente IA per la consulenza progetti di ${BRAND}. Le mostro quale soluzione è adatta al suo progetto e come ottenere rapidamente l’offerta.`,
    consentTitle: 'Input vocale', consent: 'Per l’input vocale la sua voce viene trasmessa al nostro fornitore ElevenLabs per convertirla in testo. Nessuna registrazione viene conservata. È d’accordo?',
    yes: "D'accordo", no: 'Preferisco scrivere', listening: 'Ascolto …', speaking: 'parla …', connecting: 'Connessione …',
    privacy: 'Privacy', demo: 'Demo – non ancora collegato al servizio IA', error: 'Connessione non riuscita. Ci scriva a',
    voiceDemo: "L'input vocale funzionerà quando l'assistente sarà collegato.",
  },
  es: {
    open: '¿Preguntas? Asistente IA', label: 'Asistente IA · voz e imagen generadas por IA',
    technik: 'Técnica', beratung: 'Asesoría de proyecto', technikRole: 'Diseño, acústica, flujo de aire', beratungRole: 'Solución adecuada, proceso, consulta',
    placeholder: 'Su pregunta …', send: 'Enviar', mic: 'Hablar', stop: 'Terminar', close: 'Cerrar',
    hiTechnik: `Hola, soy el asistente IA técnico de ${BRAND}. Le explico cómo se diseñan nuestras cabinas acústicas: acústica, flujo de aire, construcción. Los diseños y precios vinculantes los recibe de nuestro equipo.`,
    hiBeratung: `Hola, soy el asistente IA de asesoría de proyectos de ${BRAND}. Le muestro qué solución encaja con su proyecto y cómo obtener su oferta rápidamente.`,
    consentTitle: 'Entrada de voz', consent: 'Para la entrada de voz, su voz se envía a nuestro proveedor ElevenLabs para convertirla en texto. No se guarda ninguna grabación. ¿Está de acuerdo?',
    yes: 'De acuerdo', no: 'Prefiero escribir', listening: 'Escuchando …', speaking: 'habla …', connecting: 'Conectando …',
    privacy: 'Privacidad', demo: 'Demo – aún no conectado al servicio IA', error: 'Error de conexión. Escríbanos a',
    voiceDemo: 'La entrada de voz funcionará cuando el asistente esté conectado.',
  },
}[lang];

const PRIVACY_URL = SCRIPT?.dataset.privacy || ({
  'forcotech.com': { de: '/datenschutz/', en: '/en/privacy/', fr: '/fr/confidentialite/', it: '/it/privacy/', es: '/es/privacidad/' }[lang],
  'silent-mode.com': `/${lang}/datenschutz.html`,
  'esilent-schallhauben.com': lang === 'de' ? '/de/datenschutz.html' : '/en/datenschutz.html',
}[CFG.site]) || 'https://silent-mode.com/de/datenschutz.html';

const PERSONAS = {
  technik: { name: T.technik, role: T.technikRole, hi: T.hiTechnik, voice: CFG.voiceTechnik, fullName: 'KI-Assistent Technik' },
  beratung: { name: T.beratung, role: T.beratungRole, hi: T.hiBeratung, voice: CFG.voiceBeratung, fullName: 'KI-Assistent Projektberatung' },
};

/* ---------- Stilisierte Avatare (Platzhalter bis zu den Illustrationen nach Foto) ---------- */
function avatarSvg(who, size) {
  const skin = who === 'technik' ? '#e9c4a6' : '#efcdb2';
  const hair = who === 'technik' ? '#b9b7b2' : '#5a3b2e';
  const shirt = who === 'technik' ? '#2b2f36' : CFG.accent;
  const hairShape = who === 'technik'
    ? '<path d="M30 44c0-17 9-26 20-26s20 9 20 26c-3-8-8-12-20-12s-17 4-20 12z" fill="' + hair + '"/>'
    : '<path d="M27 50c-2-22 8-33 23-33s25 11 23 33c0 10 2 20 6 26H21c4-6 6-16 6-26z" fill="' + hair + '"/>';
  const glasses = who === 'technik'
    ? '<g fill="none" stroke="#2b2f36" stroke-width="1.6"><circle cx="42" cy="47" r="5.5"/><circle cx="58" cy="47" r="5.5"/><path d="M47.5 47h5"/></g>'
    : '';
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">
    <circle cx="50" cy="50" r="50" fill="#f3f1ee"/>
    ${who === 'beratung' ? hairShape : ''}
    <path d="M18 100c2-18 15-26 32-26s30 8 32 26z" fill="${shirt}"/>
    <rect x="44" y="62" width="12" height="14" rx="5" fill="${skin}"/>
    <ellipse cx="50" cy="48" rx="19" ry="22" fill="${skin}"/>
    ${who === 'technik' ? hairShape : ''}
    <g class="eyes" fill="#2b2f36"><circle cx="42" cy="47" r="2"/><circle cx="58" cy="47" r="2"/></g>
    ${glasses}
    <ellipse class="mouth" cx="50" cy="60" rx="5.5" ry="1.4" fill="#7a3b33"/>
  </svg>`;
}

/* ---------- Demo-Antworten (nur ohne Agent-ID) ---------- */
const DEMO_ANSWERS = [
  [/db|dezibel|leiser|dämm|daemm|lärm|laerm/i, 'Je nach Ausführung typisch −15 bis −20 dB(A), bei der H-Serie laut Website bis −25 dB(A). Ob das für Ihren Grenzwert reicht, rechnen wir für Ihr Projekt aus – Gerät, Abstand und Zielwert genügen für eine erste Einschätzung.'],
  [/r290|propan|kältemittel|kaeltemittel/i, 'Ja, auch R290-Anlagen hausen wir ein: Hauben ohne Boden und mit Durchströmöffnungen wirken bei einem Leck einer Ansammlung von Propan entgegen. Das ATEX-Konzept der Anlage bleibt Sache von Hersteller bzw. Betreiber.'],
  [/liefer|wann|dauer/i, 'Sonderanfertigungen meist 40–60 Tage ab Bestellung. Das Angebot kommt in der Regel innerhalb weniger Stunden, bei komplexen Projekten in 2–3 Tagen.'],
  [/preis|kost|€|euro|budget/i, 'Preise nenne ich als KI nicht. Für Standardprodukte zeigt das Planungstool Listen- bzw. Festpreise, alles andere bieten wir projektbezogen an: https://www.forcotech.com/konfigurator/'],
  [/wartung|service|zugang|tür|tuer/i, 'Es gibt keine Türen mit Schlössern – alle Paneele lassen sich ausbauen. So bleibt jede Seite für Service und Wartung zugänglich.'],
  [/hsa3|material|brenn/i, 'Die Innenverkleidung ist HSA3, ein Meta-Akustik-Metall von ABSORA: faserfrei, nicht brennbar (A1), wirksam von 100 Hz bis 18 kHz. Tragwerk und Paneele sind aus Aluminium.'],
  [/batterie|bess|speicher|wechselrichter|pv/i, 'Für Batteriespeicher und PV-Wechselrichter gibt es eigene Hauben. Im BESS-Planungstool sehen Sie die Lärmkarte vor und nach der Haube: https://esilent-schallhauben.com/de/bess-planung.html'],
];
function demoAnswer(q) {
  for (const [re, a] of DEMO_ANSWERS) if (re.test(q)) return a;
  return `Im Demo-Modus kenne ich nur wenige Antworten. Verbunden beantworte ich Fragen zu Schallhauben, Auslegung und Ablauf aus unserer Wissensbasis. Für Ihr Projekt: ${CFG.contact}`;
}

/* ---------- Oberfläche ---------- */
const host = document.createElement('div');
host.id = 'ki-assistent';
document.body.appendChild(host);
const root = host.attachShadow({ mode: 'open' });

root.innerHTML = `
<style>
  :host { all: initial; }
  * { box-sizing: border-box; min-width: 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  .launcher { position: fixed; right: 20px; bottom: 20px; z-index: 2147483000; display: flex; align-items: center; gap: 10px;
    background: #fff; color: #1d2026; border: 1px solid #e2dfda; border-radius: 999px; padding: 6px 16px 6px 6px;
    box-shadow: 0 6px 24px rgba(0,0,0,.14); cursor: pointer; font-size: 14px; font-weight: 600; }
  .launcher:hover { border-color: ${CFG.accent}; }
  .launcher .duo { display: flex; }
  .launcher .duo span { width: 38px; height: 38px; border-radius: 50%; overflow: hidden; border: 2px solid #fff; }
  .launcher .duo span + span { margin-left: -10px; }
  .panel { position: fixed; right: 20px; bottom: 20px; z-index: 2147483001; width: min(390px, calc(100vw - 24px));
    height: min(620px, calc(100vh - 40px)); background: #fff; color: #1d2026; border-radius: 16px; border: 1px solid #e2dfda;
    box-shadow: 0 12px 40px rgba(0,0,0,.2); display: none; flex-direction: column; overflow: hidden; }
  .panel.open { display: flex; }
  .ai-label { background: #1d2026; color: #fff; font-size: 11.5px; padding: 6px 12px; display: flex; justify-content: space-between; align-items: center; }
  .ai-label button { background: none; border: 0; color: #fff; font-size: 18px; line-height: 1; cursor: pointer; padding: 0 2px; }
  .tabs { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid #ece9e4; }
  .tab { display: flex; gap: 8px; align-items: center; padding: 8px 10px; background: #faf9f7; border: 0; cursor: pointer; text-align: left; border-bottom: 3px solid transparent; }
  .tab.active { background: #fff; border-bottom-color: ${CFG.accent}; }
  .tab .ph { width: 34px; height: 34px; border-radius: 50%; overflow: hidden; flex: none; }
  .tab b { display: block; font-size: 13.5px; color: #1d2026; }
  .tab small { font-size: 11.5px; color: #6b6f76; }
  .stage { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-bottom: 1px solid #ece9e4; }
  .stage .big { width: 72px; height: 72px; border-radius: 50%; overflow: hidden; flex: none; transition: box-shadow .2s; }
  .stage .big.talking { box-shadow: 0 0 0 3px ${CFG.accent}33; }
  .stage .who b { font-size: 15px; }
  .stage .status { font-size: 12px; color: #6b6f76; margin-top: 2px; min-height: 16px; }
  .demo { font-size: 11.5px; background: #fff6e0; color: #7a5a00; padding: 5px 12px; }
  .log { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; background: #fff; }
  .msg { max-width: 86%; padding: 8px 11px; border-radius: 12px; font-size: 14px; line-height: 1.45; white-space: pre-wrap; word-wrap: break-word; }
  .msg.ai { background: #f3f1ee; align-self: flex-start; border-bottom-left-radius: 4px; }
  .msg.user { background: ${CFG.accent}; color: #fff; align-self: flex-end; border-bottom-right-radius: 4px; }
  .msg a { color: inherit; }
  .bar { display: flex; gap: 6px; padding: 10px; border-top: 1px solid #ece9e4; }
  .bar input { flex: 1; width: 100%; min-width: 0; border: 1px solid #d9d5cf; border-radius: 10px; padding: 10px 12px; font-size: 14px; outline: none; }
  .bar input:focus { border-color: ${CFG.accent}; }
  .btn { flex: none; border: 0; border-radius: 10px; padding: 0 12px; font-size: 13px; font-weight: 600; cursor: pointer; height: 40px; }
  .btn.send { background: #1d2026; color: #fff; }
  .btn.mic { background: #f3f1ee; color: #1d2026; display: flex; align-items: center; gap: 6px; }
  .btn.mic svg { width: 16px; height: 16px; }
  @media (max-width: 420px) { .btn.mic span { display: none; } }
  .panel { overflow-x: clip; }
  .btn.mic.live { background: ${CFG.accent}; color: #fff; }
  .foot { font-size: 11px; color: #6b6f76; padding: 0 12px 8px; }
  .foot a { color: #6b6f76; }
  .consent { position: absolute; inset: 0; background: rgba(255,255,255,.97); display: none; flex-direction: column; justify-content: center; padding: 24px; gap: 12px; }
  .consent.show { display: flex; }
  .consent h3 { margin: 0; font-size: 16px; }
  .consent p { margin: 0; font-size: 14px; line-height: 1.5; }
  .consent .row { display: flex; gap: 8px; }
  .consent .ok { background: ${CFG.accent}; color: #fff; }
  .consent .cancel { background: #f3f1ee; color: #1d2026; }
  @media (prefers-reduced-motion: reduce) { .stage .big { transition: none; } }
</style>
<button class="launcher" type="button" aria-label="${T.open}">
  <span class="duo"><span>${avatarSvg('technik', 38)}</span><span>${avatarSvg('beratung', 38)}</span></span>${T.open}
</button>
<section class="panel" role="dialog" aria-label="${T.label}">
  <div class="ai-label"><span>${T.label}</span><button class="x" type="button" aria-label="${T.close}">×</button></div>
  <div class="tabs" role="tablist">
    <button class="tab" data-p="technik" role="tab"><span class="ph">${avatarSvg('technik', 34)}</span><span><b>${T.technik}</b><small>${T.technikRole}</small></span></button>
    <button class="tab" data-p="beratung" role="tab"><span class="ph">${avatarSvg('beratung', 34)}</span><span><b>${T.beratung}</b><small>${T.beratungRole}</small></span></button>
  </div>
  <div class="stage"><div class="big"></div><div class="who"><b></b><div class="status" aria-live="polite"></div></div></div>
  ${DEMO ? `<div class="demo">${T.demo}</div>` : ''}
  <div class="log" aria-live="polite"></div>
  <form class="bar">
    <input type="text" placeholder="${T.placeholder}" aria-label="${T.placeholder}" maxlength="600">
    <button class="btn mic" type="button" aria-label="${T.mic}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg> <span>${T.mic}</span></button>
    <button class="btn send" type="submit">${T.send}</button>
  </form>
  <div class="foot"><a href="${PRIVACY_URL}" target="_blank" rel="noopener">${T.privacy}</a> · ${CFG.contact}</div>
  <div class="consent" role="alertdialog">
    <h3>${T.consentTitle}</h3><p>${T.consent}</p>
    <div class="row"><button class="btn ok" type="button">${T.yes}</button><button class="btn cancel" type="button">${T.no}</button></div>
  </div>
</section>`;

const $ = (s) => root.querySelector(s);
const panel = $('.panel'), log = $('.log'), input = $('.bar input'), micBtn = $('.mic'), statusEl = $('.status');
const big = $('.big'), whoName = $('.who b'), consentBox = $('.consent');

let persona = 'technik';
let conv = null;          // laufende ElevenLabs-Sitzung
let convMode = null;      // 'text' | 'voice'
let sdk = null;
let raf = 0;
let micConsent = false;
const greeted = { technik: false, beratung: false };

function linkify(text) {
  const esc = text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  return esc.replace(/(https:\/\/[^\s)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
            .replace(/\b(info@forcotech\.com)\b/g, '<a href="mailto:$1">$1</a>');
}
function addMsg(text, who) {
  const d = document.createElement('div');
  d.className = 'msg ' + (who === 'user' ? 'user' : 'ai');
  d.innerHTML = linkify(text);
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
}
function setStatus(s) { statusEl.textContent = s || ''; }

function mouth(open) {
  const m = big.querySelector('.mouth');
  if (m) m.setAttribute('ry', (1.4 + open * 5).toFixed(2));
  big.classList.toggle('talking', open > 0.08);
}
function talkFor(ms) { // kurze Mundbewegung bei Textantworten
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const end = performance.now() + ms;
  const step = (t) => { if (t > end) { mouth(0); return; } mouth(0.25 + 0.25 * Math.abs(Math.sin(t / 90))); requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function lipSyncLoop() {
  cancelAnimationFrame(raf);
  const tick = () => {
    if (!conv || convMode !== 'voice') { mouth(0); return; }
    let v = 0;
    try { v = conv.getOutputVolume(); } catch (e) { v = 0; }
    mouth(Math.min(1, v * 1.6));
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

function selectPersona(p, greet = true) {
  persona = p;
  root.querySelectorAll('.tab').forEach((b) => {
    const on = b.dataset.p === p;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', on);
  });
  big.innerHTML = avatarSvg(p, 72);
  whoName.textContent = PERSONAS[p].name;
  setStatus(PERSONAS[p].role);
  if (greet && !greeted[p]) { greeted[p] = true; addMsg(PERSONAS[p].hi, 'ai'); talkFor(1600); }
}

async function endConv() {
  cancelAnimationFrame(raf);
  if (conv) { try { await conv.endSession(); } catch (e) { /* bereits beendet */ } }
  conv = null; convMode = null;
  micBtn.classList.remove('live');
  micBtn.querySelector('span').textContent = T.mic;
  mouth(0);
}

async function startConv(mode) {
  if (!sdk) sdk = await import(CFG.sdkUrl);
  const P = PERSONAS[persona];
  const overrides = { agent: { firstMessage: mode === 'voice' ? P.hi : undefined, language: lang }, conversation: { textOnly: mode === 'text' } };
  if (P.voice) overrides.tts = { voiceId: P.voice };
  setStatus(T.connecting);
  conv = await sdk.Conversation.startSession({
    agentId: CFG.agentId,
    textOnly: mode === 'text',
    overrides,
    dynamicVariables: { persona, persona_name: P.fullName, marke: BRAND, modus: mode === 'voice' ? 'sprache' : 'text', website: CFG.site, sprache: LANG_NAME[lang] },
    onMessage: ({ message, source }) => {
      if (!message) return;
      if (mode === 'voice' && source !== 'user' && message.trim() === P.hi) return; // Begrüßung steht schon im Verlauf
      addMsg(message, source === 'user' ? 'user' : 'ai');
      if (source !== 'user' && mode === 'text') talkFor(Math.min(4000, 400 + message.length * 25));
    },
    onModeChange: ({ mode: m }) => { if (convMode === 'voice') setStatus(m === 'speaking' ? `${P.name} ${T.speaking}` : T.listening); },
    onStatusChange: ({ status }) => { if (status === 'disconnected') { conv = null; convMode = null; micBtn.classList.remove('live'); micBtn.querySelector('span').textContent = T.mic; setStatus(P.role); } },
    onError: () => { addMsg(`${T.error} ${CFG.contact}`, 'ai'); },
  });
  convMode = mode;
  setStatus(mode === 'voice' ? T.listening : P.role);
  if (mode === 'voice') { micBtn.classList.add('live'); micBtn.querySelector('span').textContent = T.stop; lipSyncLoop(); }
}

async function sendText(text) {
  addMsg(text, 'user');
  if (DEMO) { setTimeout(() => { const a = demoAnswer(text); addMsg(a, 'ai'); talkFor(Math.min(4000, 400 + a.length * 25)); }, 500); return; }
  try {
    if (!conv) await startConv('text');
    conv.sendUserMessage(text);
  } catch (e) { addMsg(`${T.error} ${CFG.contact}`, 'ai'); setStatus(PERSONAS[persona].role); }
}

async function toggleVoice() {
  if (convMode === 'voice') { await endConv(); setStatus(PERSONAS[persona].role); return; }
  if (DEMO) { addMsg(T.voiceDemo, 'ai'); return; }
  if (!micConsent) { consentBox.classList.add('show'); return; }
  try {
    await endConv();
    await navigator.mediaDevices.getUserMedia({ audio: true });
    await startConv('voice');
  } catch (e) { addMsg(`${T.error} ${CFG.contact}`, 'ai'); setStatus(PERSONAS[persona].role); }
}

/* ---------- Ereignisse ---------- */
$('.launcher').addEventListener('click', () => { panel.classList.add('open'); $('.launcher').style.display = 'none'; if (!greeted[persona]) selectPersona(persona); input.focus(); });
$('.x').addEventListener('click', async () => { await endConv(); panel.classList.remove('open'); $('.launcher').style.display = ''; });
root.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', async () => { if (b.dataset.p !== persona) { await endConv(); selectPersona(b.dataset.p); } }));
$('.bar').addEventListener('submit', (e) => { e.preventDefault(); const t = input.value.trim(); if (!t) return; input.value = ''; sendText(t); });
micBtn.addEventListener('click', toggleVoice);
$('.consent .ok').addEventListener('click', () => { micConsent = true; consentBox.classList.remove('show'); toggleVoice(); });
$('.consent .cancel').addEventListener('click', () => { consentBox.classList.remove('show'); input.focus(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('open')) $('.x').click(); });

selectPersona('technik', false); // Begrüßung erst beim Öffnen
