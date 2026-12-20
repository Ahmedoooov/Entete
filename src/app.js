/* Générateur d'en-têtes officiels — tout se passe dans le navigateur.
   Aucune donnée n'est enregistrée (pas de cookies, pas de stockage, pas d'envoi). */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const W = 2400;            // largeur de l'image (≈ 18 cm à 340 ppp)
  const PAD = 60;
  const GOLD = "#b8955b";
  const INK = "#161616";
  const F_AR = "KufiAr, BarlowL, sans-serif";
  const F_TZ = "TifiN, BarlowL, sans-serif";
  const F_FR = "BarlowL, KufiAr, sans-serif";

  const canvas = $("canvas");
  const coa = new Image();
  coa.src = window.COA_SRC;
  $("topLogo").src = window.COA_SRC;
  $("favicon").href = window.COA_SRC;
  if (location.protocol === "file:") $("getApp").hidden = true;

  /* ---------- Langue de l'interface (non enregistrée) ---------- */
  let LANG = (navigator.language || "fr").slice(0, 2);
  if (!I18N[LANG]) LANG = "fr";
  const T = (k) => I18N[LANG][k] || I18N.fr[k] || k;

  /* ---------- Remplissage des listes ---------- */
  function fillSelect(sel, items) {
    const keep = sel.value;
    sel.innerHTML = "";
    items.forEach(([label, value]) => sel.add(new Option(label, value)));
    if ([...sel.options].some((o) => o.value === keep)) sel.value = keep;
  }
  function buildLists() {
    fillSelect($("ministere"), MINISTERES.map((m) => [m.id === "autre" ? T("otherMin") : (LANG === "ar" ? m.ar.join(" ") : m.fr.join(" ")), m.id]));
    fillSelect($("academie"), [...ACADEMIES.map((a, i) => [LANG === "ar" ? a.ar : a.fr.replace(/^l’/, "L’"), String(i)]), [T("other"), "autre"]]);
    fillSelect($("type"), TYPES.map((t) => [t.id === "aucun" ? T("t_aucun") : (LANG === "ar" ? T("t_" + t.id) : T("t_" + t.id) + " — " + I18N.ar["t_" + t.id]), t.id]));
    buildDirections();
  }
  function buildDirections() {
    const v = $("academie").value;
    const items = v === "autre" || v === "" ? [] : ACADEMIES[+v].dp.map((d, i) => [LANG === "ar" ? d[0] : d[1], String(i)]);
    fillSelect($("direction"), [...items, [T("other"), "autre"]]);
  }
  function applyLang(lang) {
    LANG = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = T(el.dataset.i18n)));
    document.querySelectorAll("[data-i18n-html]").forEach((el) => (el.innerHTML = T(el.dataset.i18nHtml)));
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    buildLists();
  }
  document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.lang)));

  function getStyle() { const r = document.querySelector('input[name="style"]:checked'); return r ? r.value : "artz"; }
  function lines(txt) { return txt.split("\n").map((s) => s.trim()).filter(Boolean); }
  function deElision(name) { return /^[AEIOUÉÈÊÂÎÔÛaeiouéèêâîôû]/.test(name) ? "d’" + name : "de " + name; }

  function fillMinistere() {
    const m = MINISTERES.find((x) => x.id === $("ministere").value);
    $("minAr").value = m.ar.join("\n");
    $("minFr").value = m.fr.join("\n");
    $("minTz").value = (m.tz || []).join("\n");
    if (m.id === "autre") $("minEdit").open = true;
    updateTzNote();
  }
  function updateTzNote() {
    const needTz = getStyle() !== "arfr";
    $("tzNote").hidden = !(needTz && !lines($("minTz").value).length);
  }
  function fillAcademie() {
    const v = $("academie").value;
    buildDirections();
    if (v === "autre") return;
    const a = ACADEMIES[+v];
    $("acaAr").value = "الأكاديمية الجهوية للتربية والتكوين لجهة " + a.ar;
    $("acaFr").value = "Académie Régionale d’Éducation et de Formation " + (a.fr.startsWith("l’") ? "de " + a.fr : a.fr);
    $("direction").value = "0";
    fillDirection();
  }
  function fillDirection() {
    const v = $("academie").value, d = $("direction").value;
    if (v === "autre" || d === "autre") return;
    const dp = ACADEMIES[+v].dp[+d];
    $("dirAr").value = "المديرية الإقليمية ب" + dp[0];
    $("dirFr").value = "Direction Provinciale " + deElision(dp[1]);
  }

  function setExample() {
    $("form").reset();
    $("ministere").value = "education";
    document.querySelector('input[name="style"][value="artz"]').checked = true;
    fillMinistere();
    $("academie").value = String(ACADEMIES.findIndex((a) => a.fr === "Souss-Massa"));
    fillAcademie();
    $("direction").value = String(ACADEMIES.find((a) => a.fr === "Souss-Massa").dp.findIndex((d) => d[1] === "Inezgane-Aït Melloul"));
    fillDirection();
    $("type").value = "lycee";
    $("nomAr").value = "علال الفاسي";
    $("nomFr").value = "Allal El Fassi";
    $("extraAr").value = ""; $("extraFr").value = "";
  }

  /* ---------- Outils de texte ---------- */
  function font(ctx, weight, size, fam) { ctx.font = `${weight} ${size}px ${fam}`; }
  function tw(ctx, s) { return ctx.measureText(s).width; }

  // Découpe équilibrée d'un texte en au plus n lignes
  function wrap(ctx, text, maxW, maxLines) {
    const words = text.split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    if (tw(ctx, words.join(" ")) <= maxW || words.length === 1 || maxLines < 2) return [words.join(" ")];
    let best = null;
    for (let n = 2; n <= Math.min(maxLines, words.length); n++) {
      const res = bestSplit(ctx, words, n);
      if (!best || res.max < best.max) best = res;
      if (res.max <= maxW) return res.lines;
    }
    return best.lines;
  }
  function bestSplit(ctx, words, n) {
    const N = words.length;
    const width = (i, j) => tw(ctx, words.slice(i, j).join(" "));
    const memo = new Map();
    function go(i, k) {
      const key = i + "," + k;
      if (memo.has(key)) return memo.get(key);
      let r;
      if (k === 1) r = { max: width(i, N), cuts: [] };
      else {
        r = { max: Infinity, cuts: [] };
        for (let j = i + 1; j <= N - k + 1; j++) {
          const sub = go(j, k - 1);
          const m = Math.max(width(i, j), sub.max);
          if (m < r.max) r = { max: m, cuts: [j, ...sub.cuts] };
        }
      }
      memo.set(key, r);
      return r;
    }
    const r = go(0, n);
    const out = [];
    let s = 0;
    for (const c of [...r.cuts, N]) { out.push(words.slice(s, c).join(" ")); s = c; }
    return { max: r.max, lines: out };
  }

  // Ajuste la taille de police pour que les lignes tiennent dans maxW
  function fit(ctx, rawLines, weight, size, fam, maxW, maxLines, minSize) {
    let s = size, ls;
    for (;;) {
      font(ctx, weight, s, fam);
      ls = rawLines.length > 1 ? rawLines : wrap(ctx, rawLines[0] || "", maxW, maxLines);
      const mw = Math.max(0, ...ls.map((l) => tw(ctx, l)));
      if (mw <= maxW || s <= minSize) break;
      s -= 2;
    }
    return { lines: ls, size: s };
  }

  // Justification arabe par allongement (tatweel), comme sur le logo officiel
  const DUAL = "بتثجحخسشصضطظعغفقكلمنهيئى";
  const ARL = /[\u0620-\u064A]/;
  function kashida(ctx, line, target) {
    if (tw(ctx, line) >= target - 4) return line;
    const words = line.split(" ");
    const cand = [];
    words.forEach((w, wi) => {
      for (let i = w.length - 2; i >= 1; i--) {
        const a = w[i], b = w[i + 1];
        if (DUAL.includes(a) && ARL.test(b) && !(a === "ل" && "اأإآ".includes(b))) { cand.push({ wi, pos: i + 1 }); break; }
      }
    });
    if (!cand.length) return line;
    const picks = cand.slice(-2).reverse();
    const count = picks.map(() => 0);
    const build = () => words.map((w, wi) => {
      const p = picks.findIndex((c) => c.wi === wi);
      return p < 0 ? w : w.slice(0, picks[p].pos) + "ـ".repeat(count[p]) + w.slice(picks[p].pos);
    }).join(" ");
    let out = line, k = 0;
    for (let it = 0; it < 120; it++) {
      count[k % picks.length]++; k++;
      const next = build();
      if (tw(ctx, next) > target + 2) break;
      out = next;
    }
    return out;
  }

  // Ligne LTR justifiée par espacement des mots
  function drawJustified(ctx, line, x, y, target) {
    const words = line.split(" ");
    const sum = words.reduce((s, w) => s + tw(ctx, w), 0);
    const space = tw(ctx, " ");
    const gap = words.length > 1 ? (target - sum) / (words.length - 1) : 0;
    if (words.length < 2 || gap < space || gap > space * 3.2) { ctx.fillText(line, x, y); return; }
    let cx = x;
    for (const w of words) { ctx.fillText(w, cx, y); cx += tw(ctx, w) + gap; }
  }

  function rule(ctx, x1, x2, y, h, color) { ctx.fillStyle = color || GOLD; ctx.fillRect(Math.min(x1, x2), y, Math.abs(x2 - x1), h); }

  /* ---------- Blocs ---------- */
  // Bloc « royaume + trait + ministère » ; align: "right" (arabe) ou "left"
  function measureBlock(ctx, b) {
    let h = b.titleSize * 1.25 + 34;
    h += b.lines.length * b.size * b.lh;
    return h;
  }
  function drawBlock(ctx, b, x, y) {
    const rtl = b.align === "right";
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.textAlign = rtl ? "right" : "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = INK;
    font(ctx, b.titleWeight, b.titleSize, b.fam);
    let cy = y + b.titleSize;
    ctx.fillText(b.title, x, cy);
    const tW = tw(ctx, b.title);
    cy += b.titleSize * 0.25 + 14;
    rule(ctx, x, rtl ? x - tW - 12 : x + tW + 12, cy, 3);
    cy += 20;
    font(ctx, b.weight, b.size, b.fam);
    const widths = b.lines.map((l) => tw(ctx, l));
    const maxW = Math.max(...widths);
    b.lines.forEach((l, i) => {
      cy += b.size * b.lh;
      const base = cy - b.size * (b.lh - 1) - 2;
      const justify = rtl && b.lines.length > 1 && widths[i] > maxW * 0.85;
      ctx.fillStyle = INK;
      if (rtl) ctx.fillText(justify ? kashida(ctx, l, maxW) : l, x, base);
      else if (justify) drawJustified(ctx, l, x, base, maxW);
      else ctx.fillText(l, x, base);
    });
    ctx.direction = "ltr";
  }

  function state() {
    const g = (id) => $(id).value.trim();
    return {
      style: getStyle(),
      minAr: lines($("minAr").value), minFr: lines($("minFr").value), minTz: lines($("minTz").value),
      showEtab: $("showEtab").checked,
      acaAr: g("acaAr"), acaFr: g("acaFr"), dirAr: g("dirAr"), dirFr: g("dirFr"),
      type: TYPES.find((t) => t.id === g("type")),
      nomAr: g("nomAr"), nomFr: g("nomFr"), extraAr: g("extraAr"), extraFr: g("extraFr"),
      langEtab: g("langEtab"), nameLang: g("nameLang"), lineBottom: $("lineBottom").checked, color: g("color"),
    };
  }

  /* ---------- Dessin complet ---------- */
  function render(target, opts) {
    const s = state();
    const bg = opts && opts.background;
    const ctx = target.getContext("2d");
    // première passe : mesure, deuxième passe : dessin
    let height = 1400;
    for (let pass = 0; pass < 2; pass++) {
      target.width = W; target.height = height;
      ctx.clearRect(0, 0, W, height);
      if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, W, height); }
      height = paint(ctx, s);
    }
    return target;
  }

  // Ajuste une ligne : d'abord sur une seule ligne (en réduisant), sinon sur deux
  function fitOne(ctx, text, weight, size, fam, maxW, minSize) {
    const one = fit(ctx, [text], weight, size, fam, maxW, 1, minSize);
    font(ctx, weight, one.size, fam);
    if (tw(ctx, one.lines[0] || "") <= maxW) return one;
    return fit(ctx, [text], weight, size, fam, maxW, 2, minSize);
  }

  // Lignes académie / direction / ligne supplémentaire, alignées ligne par ligne
  function drawRows(ctx, s, y, o) {
    const rows = [];
    if (s.acaAr || s.acaFr) rows.push({ ar: s.acaAr, fr: s.acaFr, bold: true });
    if (s.dirAr || s.dirFr) rows.push({ ar: s.dirAr, fr: s.dirFr });
    if (s.extraAr || s.extraFr) rows.push({ ar: s.extraAr, fr: s.extraFr });
    for (const r of rows) {
      const sAr = r.bold ? o.sizeAr + 4 : o.sizeAr, sFr = r.bold ? o.sizeFr + 4 : o.sizeFr;
      const wa = r.bold ? 700 : 400, wf = r.bold ? 600 : 400;
      const fa = o.useAr && r.ar ? fitOne(ctx, r.ar, wa, sAr, F_AR, o.wAr, 30) : null;
      const ff = o.useFr && r.fr ? fitOne(ctx, r.fr, wf, sFr, F_FR, o.wFr, 30) : null;
      const first = y + Math.max(fa ? fa.size * 1.5 : 0, ff ? ff.size * 1.32 : 0);
      let end = first;
      if (fa) {
        font(ctx, wa, fa.size, F_AR); ctx.direction = "rtl"; ctx.textAlign = o.alignAr; ctx.fillStyle = INK;
        fa.lines.forEach((l, i) => { const b = first + i * fa.size * 1.5; ctx.fillText(l, o.xAr, b); end = Math.max(end, b); });
      }
      if (ff) {
        font(ctx, wf, ff.size, F_FR); ctx.direction = "ltr"; ctx.textAlign = o.alignFr; ctx.fillStyle = INK;
        ff.lines.forEach((l, i) => { const b = first + i * ff.size * 1.32; ctx.fillText(l, o.xFr, b); end = Math.max(end, b); });
      }
      y = end + 12;
    }
    return y;
  }

  // Nom de l'établissement sur une ligne : arabe, français ou les deux côte à côte
  function drawSchool(ctx, s, y) {
    const type = s.type || TYPES[0];
    const nameAr = [type.ar, s.nomAr].filter(Boolean).join(" ");
    const nameFr = [type.fr, s.nomFr].filter(Boolean).join(" ");
    const showAr = s.nameLang !== "fr" && s.nomAr, showFr = s.nameLang !== "ar" && s.nomFr;
    if (!showAr && !showFr) return y;
    y += 24;
    rule(ctx, W / 2 - 260, W / 2 - 20, y, 2.5);
    rule(ctx, W / 2 + 20, W / 2 + 260, y, 2.5);
    ctx.save(); ctx.translate(W / 2, y + 1.25); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = GOLD; ctx.fillRect(-7, -7, 14, 14); ctx.restore();
    const maxW = W - 2 * PAD;
    let sa = 50, sf = 42, wA = 0, wF = 0;
    const GAP = 80;
    for (;;) {
      font(ctx, 700, sa, F_AR); wA = showAr ? tw(ctx, nameAr) : 0;
      font(ctx, 600, sf, F_FR); wF = showFr ? tw(ctx, nameFr) : 0;
      const total = wA + wF + (showAr && showFr ? GAP : 0);
      if (total <= maxW || sa <= 30) break;
      sa -= 2; sf -= 2;
    }
    const total = wA + wF + (showAr && showFr ? GAP : 0);
    const base = y + 14 + sa * 1.25;
    const x0 = (W - total) / 2;
    ctx.fillStyle = s.color; ctx.textBaseline = "alphabetic";
    if (showFr) { font(ctx, 600, sf, F_FR); ctx.direction = "ltr"; ctx.textAlign = "left"; ctx.fillText(nameFr, x0, base); }
    if (showAr) { font(ctx, 700, sa, F_AR); ctx.direction = "rtl"; ctx.textAlign = "right"; ctx.fillText(nameAr, x0 + total, base); }
    if (showAr && showFr) {
      ctx.save(); ctx.translate(x0 + wF + GAP / 2, base - sf * 0.35); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = GOLD; ctx.fillRect(-6, -6, 12, 12); ctx.restore();
    }
    return base + sa * 0.45;
  }

  function paint(ctx, s) {
    const hasTz = s.minTz.length > 0;
    const style = (s.style !== "arfr" && !hasTz) ? "arfr" : s.style;
    const coaH = 290;
    const coaW = coa.naturalWidth ? coaH * coa.naturalWidth / coa.naturalHeight : coaH;
    const sideW = (W - coaW) / 2 - PAD - 40;
    const top = 22;
    const useAr = s.langEtab !== "fr", useFr = s.langEtab !== "ar";

    // Bloc arabe (droite)
    const fitAr = fit(ctx, s.minAr.length ? s.minAr : [""], 400, 46, F_AR, sideW, 3, 32);
    const ar = { align: "right", fam: F_AR, title: ROYAUME.ar, titleSize: 46, titleWeight: 400,
      lines: fitAr.lines, size: fitAr.size, weight: 400, lh: 1.42 };

    // Bloc gauche : tamazight ou français
    let left;
    if (style === "arfr") {
      const f = fit(ctx, s.minFr.length ? s.minFr : [""], 400, 40, F_FR, sideW, 3, 30);
      left = { align: "left", fam: F_FR, title: ROYAUME.fr, titleSize: 46, titleWeight: 500, lines: f.lines, size: f.size, weight: 400, lh: 1.28 };
    } else {
      const f = fit(ctx, s.minTz, 400, 37, F_TZ, sideW, 3, 28);
      left = { justify: false, align: "left", fam: F_TZ, title: ROYAUME.tz, titleSize: 39, titleWeight: 400, lines: f.lines, size: f.size, weight: 400, lh: 1.5 };
    }
    const hAr = measureBlock(ctx, ar), hL = measureBlock(ctx, left);
    const drawCoa = (cy) => { if (coa.complete && coa.naturalWidth) ctx.drawImage(coa, (W - coaW) / 2, cy, coaW, coaH); };
    let y;

    if (style !== "tri") {
      // Présentation compacte : académie et direction juste sous le nom du ministère
      drawBlock(ctx, ar, W - PAD, top);
      drawBlock(ctx, left, PAD, top);
      y = top + Math.max(hAr, hL) + 8;
      if (s.showEtab) {
        y = drawRows(ctx, s, y, { useAr, useFr, xAr: W - PAD, xFr: PAD, wAr: sideW, wFr: sideW,
          alignAr: "right", alignFr: "left", sizeAr: 34, sizeFr: 32 });
      }
      const colH = y - top;
      const coaTop = colH > coaH ? top + (colH - coaH) / 2 : top;
      drawCoa(coaTop);
      y = Math.max(y, coaTop + coaH);
    } else {
      // Présentation trilingue : logo officiel complet
      const bandH = Math.max(coaH, hAr, hL);
      const mid = top + bandH / 2;
      drawCoa(mid - coaH / 2);
      drawBlock(ctx, ar, W - PAD, mid - hAr / 2);
      drawBlock(ctx, left, PAD, mid - hL / 2);
      y = top + bandH + 16;
      if (s.minFr.length) {
        ctx.direction = "ltr"; ctx.textAlign = "center"; ctx.fillStyle = INK;
        font(ctx, 700, 46, F_FR);
        y += 46;
        ctx.fillText(ROYAUME.fr, W / 2, y);
        const t = tw(ctx, ROYAUME.fr);
        rule(ctx, PAD, W / 2 - t / 2 - 30, y - 16, 3);
        rule(ctx, W / 2 + t / 2 + 30, W - PAD, y - 16, 3);
        const f = fit(ctx, [s.minFr.join(" ")], 400, 40, F_FR, W - 2 * PAD - 60, 2, 30);
        font(ctx, 400, f.size, F_FR); ctx.fillStyle = INK;
        f.lines.forEach((l) => { y += f.size * 1.22; ctx.fillText(l, W / 2, y); });
        y += 20;
        rule(ctx, PAD, W - PAD, y, 3);
        y += 6;
      }
      if (s.showEtab) {
        const both = useAr && useFr;
        const colW = both ? (W - 2 * PAD) / 2 - 40 : W - 2 * PAD;
        y = drawRows(ctx, s, y, { useAr, useFr, xAr: both ? W - PAD : W / 2, xFr: both ? PAD : W / 2, wAr: colW, wFr: colW,
          alignAr: both ? "right" : "center", alignFr: both ? "left" : "center", sizeAr: 36, sizeFr: 34 });
      }
    }

    if (s.showEtab) y = drawSchool(ctx, s, y);
    y += 20;
    if (s.lineBottom) { rule(ctx, PAD, W - PAD, y, 3); y += 3; }
    y += 10;
    ctx.direction = "ltr";
    return Math.ceil(y);
  }

  /* ---------- Aperçu en direct ---------- */
  let pending = false;
  function refresh() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; render(canvas); });
  }

  /* ---------- Téléchargements ---------- */
  function fileBase() {
    const s = state();
    const base = (s.nomFr || "entete").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
    return "entete-" + (base || "officiel");
  }
  function save(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  function toBlob(c, type, q) { return new Promise((res) => c.toBlob(res, type, q)); }
  function say(t) { $("msg").textContent = t; clearTimeout(say.t); say.t = setTimeout(() => ($("msg").textContent = ""), 5000); }

  $("dlPng").addEventListener("click", async () => {
    const c = render(document.createElement("canvas"));
    save(await toBlob(c, "image/png"), fileBase() + ".png");
    say(T("m_png"));
  });
  $("dlJpg").addEventListener("click", async () => {
    const c = render(document.createElement("canvas"), { background: "#ffffff" });
    save(await toBlob(c, "image/jpeg", 0.95), fileBase() + ".jpg");
    say(T("m_jpg"));
  });
  $("dlDocx").addEventListener("click", async () => {
    const c = render(document.createElement("canvas"), { background: "#ffffff" });
    const png = new Uint8Array(await (await toBlob(c, "image/png")).arrayBuffer());
    save(window.buildDocx(png, c.width, c.height), fileBase() + ".docx");
    say(T("m_docx"));
  });
  $("copy").addEventListener("click", async () => {
    try {
      const c = render(document.createElement("canvas"), { background: "#ffffff" });
      const item = new ClipboardItem({ "image/png": toBlob(c, "image/png") });
      await navigator.clipboard.write([item]);
      say(T("m_copy"));
    } catch (e) {
      say(T("m_copyFail"));
    }
  });

  /* ---------- Événements ---------- */
  $("form").addEventListener("submit", (e) => e.preventDefault());
  $("ministere").addEventListener("change", () => { fillMinistere(); refresh(); });
  $("styleBox").addEventListener("change", () => { updateTzNote(); refresh(); });
  $("academie").addEventListener("change", () => { fillAcademie(); refresh(); });
  $("direction").addEventListener("change", () => { fillDirection(); refresh(); });
  $("showEtab").addEventListener("change", () => { $("etabFields").hidden = !$("showEtab").checked; refresh(); });
  $("minTz").addEventListener("input", updateTzNote);
  $("resetBtn").addEventListener("click", () => { setExample(); $("etabFields").hidden = false; refresh(); });
  $("form").addEventListener("input", refresh);
  $("form").addEventListener("change", refresh);

  applyLang(LANG);
  setExample();
  const ready = [
    document.fonts.load(`400 40px ${F_AR}`, "المملكة"), document.fonts.load(`700 40px ${F_AR}`, "المملكة"),
    document.fonts.load(`400 40px ${F_TZ}`, "ⵜⴰⴳⵍⴷⵉⵜ"),
    document.fonts.load(`400 40px ${F_FR}`, "Royaume"), document.fonts.load(`500 40px ${F_FR}`, "Royaume"),
    document.fonts.load(`600 40px ${F_FR}`, "Royaume"), document.fonts.load(`700 40px ${F_FR}`, "Royaume"),
    new Promise((r) => { if (coa.complete) r(); else { coa.onload = r; coa.onerror = r; } }),
  ];
  render(canvas);
  Promise.all(ready).then(() => document.fonts.ready).then(refresh);
})();
