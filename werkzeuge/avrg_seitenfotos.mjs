// AVRG-Darstellung (Daniel, 08.12.2026): fotografiert die drei Landingpages als ganze Seite (Desktop + iPhone)
// und schreibt die Abschnittsgrenzen dazu. Aufruf: node avrg_seitenfotos.mjs <devtools-port> <basis-url> <zielordner>
import { writeFileSync } from "node:fs";
const [port, basis, ziel] = process.argv.slice(2);
const daten = {};
for (const stil of ["1", "2", "3"]) for (const [geraet, B] of [["desktop", 1280], ["iphone", 390]]) {
  const neu = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(neu.webSocketDebuggerUrl);
  let nr = 0; const offen = new Map();
  const s = (method, params = {}) => new Promise((ok, f) => { const id = ++nr; offen.set(id, { ok, f }); ws.send(JSON.stringify({ id, method, params })); });
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && offen.has(m.id)) { const p = offen.get(m.id); offen.delete(m.id); m.error ? p.f(new Error(m.error.message)) : p.ok(m.result); } };
  await new Promise((ok) => (ws.onopen = ok));
  const mobil = B < 800;
  await s("Emulation.setDeviceMetricsOverride", { width: B, height: mobil ? 844 : 800, deviceScaleFactor: 1, mobile: mobil });
  await s("Page.enable"); await s("Runtime.enable");
  await s("Page.navigate", { url: `${basis}/zielgruppen/avrg/vorschau/landingpage-${stil}/?farbe=sofort&vorschau` });
  await new Promise((r) => setTimeout(r, 2500));
  // einmal ganz durchscrollen, damit Einblendungen auslösen
  await s("Runtime.evaluate", { expression: `(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,120))}scrollTo(0,0);await new Promise(r=>setTimeout(r,800))})()`, awaitPromise: true });
  const r = await s("Runtime.evaluate", { returnByValue: true, expression: `(()=>{const h=document.documentElement.scrollHeight;const q=[...document.querySelectorAll('body > header, body > section, main > section, body > footer, main > header, main > footer, body > main > *')].filter(e=>e.offsetHeight>60);const t=[...new Set(q.map(e=>Math.round(e.getBoundingClientRect().top+scrollY)))].sort((a,b)=>a-b);return {h,t,ueb:q.map(e=>{const x=e.querySelector('h1,h2,h3');return x?x.textContent.trim().slice(0,70):''})}})()` });
  const { h, t, ueb } = r.result.value;
  const hoehe = Math.min(h, 14000);
  await s("Emulation.setDeviceMetricsOverride", { width: B, height: hoehe, deviceScaleFactor: 1, mobile: mobil });
  await new Promise((r) => setTimeout(r, 1200));
  const bild = await s("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: B, height: hoehe, scale: 1 } });
  writeFileSync(`${ziel}/lp${stil}-${geraet}.png`, Buffer.from(bild.data, "base64"));
  daten[`lp${stil}-${geraet}`] = { breite: B, hoehe, abschnitte: t, ueberschriften: ueb };
  await fetch(`http://127.0.0.1:${port}/json/close/${neu.id}`); ws.close();
}
writeFileSync(`${ziel}/abschnitte.json`, JSON.stringify(daten, null, 1));
console.log("ok");
