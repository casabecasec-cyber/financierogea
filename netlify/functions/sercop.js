// netlify/functions/sercop.js
// Consultas públicas al SERCOP para el menú «Compras Públicas» (POST /api/sercop):
//  - accion "ocds":   búsqueda de procesos en la API de Contrataciones Abiertas (OCDS) de datos abiertos del SERCOP.
//  - accion "record": detalle de un proceso (ocid) en la misma API.
//  - accion "nco":    intenta leer el listado público de «Necesidades de Ínfima Cuantía» del portal.
//  - accion "pagina": lee una página pública del portal compraspublicas.gob.ec (por ejemplo el detalle de una
//                     necesidad de ínfima cuantía) y devuelve su texto y enlaces, para analizarla con IA.
// Si el SERCOP cambia sus páginas, exige inicio de sesión o bloquea al servidor, la respuesta lo indica
// con ok:false y un mensaje: nunca se inventan datos.

const H = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json" };
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
const OCDS = "https://datosabiertos.compraspublicas.gob.ec/PLATAFORMA/api";

// El dominio de datos abiertos del SERCOP publica más de una dirección IP y alguna deja la conexión
// colgada: con fetch eso termina en «fetch failed». Por eso se resuelven todas las direcciones, se
// prueba cada una con un tiempo límite corto, se recuerda la que respondió y se reintenta una vez.
// La verificación TLS se mantiene contra el nombre del dominio (servername).
const https = require("https"), dns = require("dns");
const DIR_OK = {}; // host -> { ip, family, hasta }
function pedirA(u, ip, family, ms, opciones) {
  return new Promise((resolve, reject) => {
    const req = https.request({ host: u.hostname, servername: u.hostname, port: u.port || 443, path: u.pathname + u.search, method: (opciones && opciones.method) || "GET",
      headers: { "User-Agent": UA, "Accept": "text/html,application/json,*/*", "Accept-Language": "es-EC,es;q=0.9", "Host": u.hostname },
      lookup: (h, o, cb) => { if (o && o.all) cb(null, [{ address: ip, family }]); else cb(null, ip, family); }, timeout: ms }, (res) => {
      const partes = []; let total = 0;
      res.on("data", (c) => { total += c.length; if (total > 8e6) { req.destroy(new Error("respuesta demasiado grande")); return; } partes.push(c); });
      res.on("end", () => { const buf = Buffer.concat(partes), cuerpo = buf.toString("utf8");
        resolve({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, headers: res.headers, buffer: async () => buf, text: async () => cuerpo, json: async () => JSON.parse(cuerpo) }); });
    });
    req.on("timeout", () => req.destroy(Object.assign(new Error("tiempo agotado"), { code: "ETIMEDOUT" })));
    req.on("error", reject); req.end();
  });
}
async function traer(url, ms = 4500, opciones = {}, redir = 0) {
  const u = new URL(url); let dirs = [];
  const c = DIR_OK[u.hostname]; if (c && c.hasta > Date.now()) dirs.push({ address: c.ip, family: c.family });
  try { const todas = await dns.promises.lookup(u.hostname, { all: true }); todas.sort((a, b) => a.family - b.family).forEach(d => { if (!dirs.some(x => x.address === d.address)) dirs.push(d); }); }
  catch (e) { throw Object.assign(new Error(`No se pudo resolver ${u.hostname} (${e.code || e.message})`), { code: e.code }); }
  const errores = [];
  const inicio = Date.now();
  for (let intento = 0; intento < 2; intento++) {
    if (intento && Date.now() - inicio > 6000) break; // Netlify corta las funciones a los 10 s
    for (const d of dirs) {
      try {
        const r = await pedirA(u, d.address, d.family, intento ? ms + 1500 : ms, opciones);
        DIR_OK[u.hostname] = { ip: d.address, family: d.family, hasta: Date.now() + 10 * 60 * 1000 };
        if ([301, 302, 303, 307, 308].includes(r.status) && r.headers.location && redir < 4) return traer(new URL(r.headers.location, u).href, ms, opciones, redir + 1);
        if (r.status === 429 && intento === 0) { await new Promise(z => setTimeout(z, Math.min(5, Number(r.headers["retry-after"]) || 2) * 1000)); continue; }
        return r;
      } catch (e) { errores.push(`${d.address}: ${e.code || e.message}`); if (DIR_OK[u.hostname] && DIR_OK[u.hostname].ip === d.address) delete DIR_OK[u.hostname]; }
    }
  }
  throw Object.assign(new Error(`Sin conexión con ${u.hostname} (${errores.slice(-3).join("; ")})`), { code: "ECONN" });
}
const resp = (code, obj) => ({ statusCode: code, headers: H, body: JSON.stringify(obj) });
function textoPlano(html) {
  return String(html || "").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<(br|\/p|\/div|\/tr|\/li|\/h\d)[^>]*>/gi, "\n").replace(/<\/t[dh]>/gi, " | ").replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&([a-z]+);/gi, (m, e) => ({ aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú", ntilde: "ñ", Aacute: "Á", Eacute: "É", Iacute: "Í", Oacute: "Ó", Uacute: "Ú", Ntilde: "Ñ" }[e] || " "))
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
}
function enlaces(html, base) {
  const out = []; const re = /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi; let m;
  while ((m = re.exec(html)) && out.length < 400) { let u = m[1]; try { u = new URL(u, base).href; } catch (e) {} out.push({ url: u, texto: textoPlano(m[2]).slice(0, 160) }); }
  return out;
}
function normalizarOcds(x) {
  return {
    ocid: x.ocid || x.id || "", codigo: x.title || x.codigo || "", descripcion: x.description || x.descripcion || "",
    entidad: (typeof x.buyer === "string" ? x.buyer : (x.buyer && x.buyer.name)) || x.buyerName || "", tipo: x.internal_type || x.method || x.procurementMethodDetails || "",
    monto: x.amount != null ? Number(x.amount) : (x.value && x.value.amount != null ? Number(x.value.amount) : null),
    fecha: x.date || x.fecha || "", region: x.region || "", localidad: x.locality || "", proveedores: x.single_provider || (Array.isArray(x.suppliers) ? x.suppliers.map(z => z.name || z).join(", ") : x.suppliers) || "", anio: x.year || "", mes: x.month || ""
  };
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return resp(204, {});
  let p = {}; try { p = JSON.parse(event.body || "{}"); } catch (e) {}
  if (event.httpMethod === "GET") p = Object.assign({}, event.queryStringParameters || {}, p);
  const accion = p.accion || "ocds";
  try {
    if (accion === "ocds") {
      const anioAct = new Date().getFullYear(), year = Number(p.year) || anioAct, avisos = [];
      if (year < 2015 || year > anioAct) return resp(200, { ok: false, error: `El año debe estar entre 2015 y ${anioAct}.` });
      let search = String(p.search || "").trim(), buyer = String(p.buyer || "").trim(), supplier = String(p.supplier || "").trim();
      if (search.length < 3 && buyer.length >= 3) { search = buyer; buyer = ""; avisos.push("La API exige palabras clave: se buscó con el nombre de la entidad."); }
      if (search.length < 3) return resp(200, { ok: false, error: "La API del SERCOP exige palabras clave de al menos 3 caracteres." });
      const q = new URLSearchParams({ year: String(year), search: search.slice(0, 120), page: String(Math.max(1, Number(p.page) || 1)) });
      if (buyer.length >= 3) q.set("buyer", buyer.slice(0, 120)); else if (buyer) avisos.push("El filtro de entidad necesita al menos 3 caracteres y se omitió.");
      if (supplier.length >= 3) q.set("supplier", supplier.slice(0, 120));
      const r = await traer(`${OCDS}/search_ocds?${q}`);
      if (!r.ok) return resp(200, { ok: false, error: `La API de datos abiertos del SERCOP respondió HTTP ${r.status}.` });
      const j = await r.json(); const lista = Array.isArray(j.data) ? j.data : Array.isArray(j) ? j : [];
      return resp(200, { ok: true, total: Number(j.total) || lista.length, paginas: Number(j.pages) || null, pagina: Number(j.page) || Number(p.page || 1), datos: lista.map(normalizarOcds), avisos, consulta: Object.fromEntries(q), fuente: "API de Contrataciones Abiertas del SERCOP" });
    }
    if (accion === "record") {
      if (!p.ocid) return resp(400, { ok: false, error: "Falta el ocid." });
      const r = await traer(`${OCDS}/record?ocid=${encodeURIComponent(p.ocid)}`);
      if (!r.ok) return resp(200, { ok: false, error: `HTTP ${r.status}` });
      const j = await r.json(); const rec = (j.records && j.records[0]) || j; const c = rec.compiledRelease || (rec.releases && rec.releases[rec.releases.length - 1]) || rec;
      const t = c.tender || {};
      return resp(200, { ok: true, ocid: p.ocid, titulo: t.title || "", descripcion: t.description || "", monto: t.value ? t.value.amount : null, metodo: t.procurementMethodDetails || t.procurementMethod || "",
        periodoOfertas: t.tenderPeriod || null, periodoConsultas: t.enquiryPeriod || null, entidad: (c.buyer && c.buyer.name) || "", estado: t.status || "",
        documentos: (t.documents || []).map(d => ({ titulo: d.title || d.documentType || "", url: d.url || "", fecha: d.datePublished || "" })),
        items: (t.items || []).map(i => ({ descripcion: i.description || "", cpc: i.classification ? i.classification.id : "", cantidad: i.quantity, unidad: i.unit ? i.unit.name : "" })),
        adjudicaciones: (c.awards || []).map(a => ({ proveedor: (a.suppliers || []).map(s => s.name).join(", "), monto: a.value ? a.value.amount : null, fecha: a.date || "" })) });
    }
    if (accion === "archivo") {
      let u; try { u = new URL(String(p.url || "")); } catch (e) { return resp(400, { ok: false, error: "Enlace no válido." }); }
      if (!/(^|\.)compraspublicas\.gob\.ec$|(^|\.)sercop\.gob\.ec$/.test(u.hostname)) return resp(400, { ok: false, error: "Solo se descargan archivos del portal de compras públicas." });
      const r = await traer(u.href, 6000); if (!r.ok) return resp(200, { ok: false, error: `El portal respondió HTTP ${r.status}.` });
      const buf = await r.buffer(), tipo = String(r.headers["content-type"] || ""), cd = String(r.headers["content-disposition"] || "");
      const nombre = decodeURIComponent((cd.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i) || [])[1] || u.pathname.split("/").pop() || "documento");
      const esHtml = /text\/html/i.test(tipo) || /^\s*</.test(buf.slice(0, 200).toString("latin1"));
      if (esHtml) return resp(200, { ok: false, error: `La descarga de «${nombre}» devolvió una página web, no un archivo.`, nombre });
      if (buf.length > 4.3e6) return resp(200, { ok: false, error: `«${nombre}» pesa ${(buf.length / 1e6).toFixed(1)} MB; descárgalo desde el portal y súbelo manualmente.`, nombre });
      return resp(200, { ok: true, nombre, bytes: buf.length, base64: buf.toString("base64") });
    }
    if (accion === "pagina") {
      let u; try { u = new URL(String(p.url || "")); } catch (e) { return resp(400, { ok: false, error: "Enlace no válido." }); }
      if (!/(^|\.)compraspublicas\.gob\.ec$|(^|\.)sercop\.gob\.ec$/.test(u.hostname)) return resp(400, { ok: false, error: "Solo se pueden leer páginas del portal de compras públicas." });
      const r = await traer(u.href); if (!r.ok) return resp(200, { ok: false, error: `El portal respondió HTTP ${r.status}.` });
      const html = await r.text(); const texto = textoPlano(html);
      if (/iniciar sesi[oó]n|captcha|usuario y contrase/i.test(texto) && texto.length < 2500) return resp(200, { ok: false, error: "El portal pidió iniciar sesión o un captcha para esta página." });
      return resp(200, { ok: true, url: u.href, texto: texto.slice(0, 60000), enlaces: enlaces(html, u.href).filter(l => /compraspublicas|sercop/.test(l.url)).slice(0, 200) });
    }
    if (accion === "nco") {
      const candidatos = [
        "https://www.compraspublicas.gob.ec/ProcesoContratacion/compras/NCO/FrmNCOListado.cpe",
        "https://www.compraspublicas.gob.ec/ProcesoContratacion/compras/NCO/NCOListado.cpe",
      ];
      const errores = [];
      for (const url of candidatos) {
        try {
          const r = await traer(url); if (!r.ok){ errores.push(`${url}: HTTP ${r.status}`); continue; }
          const html = await r.text(); const links = enlaces(html, url).filter(l => /NCORegistroDetalle/i.test(l.url));
          if (!links.length){ errores.push(`${url}: sin necesidades en la respuesta`); continue; }
          const filas = []; const reRow = /<tr[^>]*>([\s\S]*?)<\/tr>/gi; let m;
          while ((m = reRow.exec(html))) { const tr = m[1]; const l = enlaces(tr, url).find(x => /NCORegistroDetalle/i.test(x.url)); if (!l) continue;
            const celdas = []; const reTd = /<td[^>]*>([\s\S]*?)<\/td>/gi; let c; while ((c = reTd.exec(tr))) celdas.push(textoPlano(c[1]));
            filas.push({ url: l.url, codigo: l.texto, celdas }); }
          return resp(200, { ok: true, fuente: url, datos: filas.length ? filas : links.map(l => ({ url: l.url, codigo: l.texto, celdas: [] })) });
        } catch (e) { errores.push(`${url}: ${String(e.message || e).slice(0, 120)}`); }
      }
      return resp(200, { ok: false, error: "No se pudo leer el listado público de necesidades de ínfima cuantía desde el servidor. Usa la importación por enlace, texto o Excel.", detalle: errores });
    }
    return resp(400, { ok: false, error: "Acción no soportada." });
  } catch (e) {
    return resp(200, { ok: false, error: e.code === "ECONN" || e.code === "ETIMEDOUT" ? "El servidor del SERCOP no respondió desde Netlify en este momento (" + String(e.message).slice(0, 160) + "). Intenta de nuevo en unos minutos o usa el buscador del portal." : String(e.message || e).slice(0, 200) });
  }
};
