(() => {
  const out = new Map();
  const add = (kind, el, extra = "") => {
    const k = kind + " " + el.tagName.toLowerCase() + "." + String(el.className?.baseVal ?? el.className).trim().split(/\s+/).slice(0, 4).join(".") ;
    if (!out.has(k)) out.set(k, `${k} "${(el.textContent || el.placeholder || "").trim().slice(0, 40)}" ${extra}`);
  };
  const root = document.querySelector("dialog[open]") || document.querySelector(".hdk-pane") || document.body;
  const vis = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const hiddenBy = (el) => { for (let p = el; p && p !== document.body; p = p.parentElement) { const r = p.getBoundingClientRect(); const s = getComputedStyle(p); if (r.width <= 2 || r.height <= 2 || s.clipPath === "inset(50%)") return true; } return false; };
  const scroller = (el) => { for (let p = el; p && p !== root; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowX) && p.scrollWidth > p.clientWidth + 2) return p; } return null; };
  const layer = (el) => el.closest(".aap-bar, .aap-tabs, .aap-save, [role=toolbar]") || null;
  const texts = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode()); ) {
    const el = n.parentElement;
    if (!n.data.trim() || !el || el.closest("script,style,option,svg,.sr-only,nextjs-portal,.of-zone,.to2-line,iframe,[aria-hidden=true]") || !vis(el) || hiddenBy(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    let rects = [...range.getClientRects()].filter((r) => r.width > 1);
    // keep only what is really seen: cut by every ancestor that clips (ellipsis, line clamp, hidden overflow)
    for (let p = el; p && p !== document.body; p = p.parentElement) {
      if (!/(hidden|clip)/.test(getComputedStyle(p).overflow)) continue;
      const b = p.getBoundingClientRect();
      rects = rects.map((r) => ({ left: Math.max(r.left, b.left), right: Math.min(r.right, b.right), top: Math.max(r.top, b.top), bottom: Math.min(r.bottom, b.bottom) })).filter((r) => r.right - r.left > 1 && r.bottom - r.top > 4);
    }
    if (!rects.length) continue;
    // a word broken over two lines
    const re = /\S+/g;
    for (let m; (m = re.exec(n.data)); ) {
      if (m[0].length > 22 || /[@/\\\-.:_]/.test(m[0])) continue;
      range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length);
      if (new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top))).size > 1) add("BROKEN-WORD", el, `[${m[0]}]`);
    }
    // cut by or outside of the nearest box (a box = something with a border or a fill)
    for (let p = el; p && p !== root; p = p.parentElement) {
      const s = getComputedStyle(p), b = p.getBoundingClientRect();
      const ell = s.textOverflow === "ellipsis" || s.webkitLineClamp !== "none";
      if (ell) break;
      if (/(auto|scroll)/.test(s.overflowX)) break;
      const boxed = parseFloat(s.borderTopWidth) > 0 && parseFloat(s.borderLeftWidth) > 0 || s.backgroundColor !== "rgba(0, 0, 0, 0)" || s.overflow === "hidden";
      if (!boxed) continue;
      if (rects.some((r) => r.right > b.right + 1.5 || r.left < b.left - 1.5 || (p === el && false))) add("OUT-OF-BOX", el, `past ${p.tagName.toLowerCase()}.${String(p.className).split(/\s+/)[0]} by ${Math.round(Math.max(...rects.map((r) => r.right - b.right)))}px`);
            break;
    }
    if (rects.some((r) => r.right > innerWidth + 1 || r.left < -1) && !scroller(el)) add("OFF-SCREEN", el);
    texts.push({ el, rects, layer: layer(el) });
  }
  for (let i = 0; i < texts.length; i++)
    for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i], b = texts[j];
      if (a.layer !== b.layer || a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const sa = scroller(a.el), sb = scroller(b.el);
      if (sa !== sb) continue;
      if (a.rects.some((r) => b.rects.some((s) => Math.min(r.right, s.right) - Math.max(r.left, s.left) > 3 && Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 5))) add("TEXT-OVERLAP", a.el, `with "${b.el.textContent.trim().slice(0, 30)}"`);
    }
  const ctr = [...root.querySelectorAll("button, a[href], input:not([type=hidden]), select, textarea")].filter((e) => vis(e) && !hiddenBy(e) && !e.closest("nextjs-portal,.of-zone,iframe"));
  for (let i = 0; i < ctr.length; i++) {
    const a = ctr[i], r = a.getBoundingClientRect();
    if (!a.matches("input,select,textarea") && a.scrollWidth > a.clientWidth + 2 && getComputedStyle(a).overflow === "visible" && a.clientWidth > 0) add("SPILL", a, `${a.scrollWidth}>${a.clientWidth}`);
    if (a.matches("button,select,input:not([type=checkbox]):not([type=radio]):not([type=file])") && (r.height < 38 || r.width < 38)) add("SMALL-TAP", a, `${Math.round(r.width)}x${Math.round(r.height)}`);
    for (let j = i + 1; j < ctr.length; j++) {
      const b = ctr[j];
      if (a.contains(b) || b.contains(a) || layer(a) !== layer(b) || scroller(a) !== scroller(b)) continue;
      const s = b.getBoundingClientRect();
      if (Math.min(r.right, s.right) - Math.max(r.left, s.left) > 3 && Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 3 && !(a.closest(".al-pass") && b.closest(".al-pass"))) add("CONTROLS-OVERLAP", a, `with ${b.tagName.toLowerCase()} "${(b.textContent || b.ariaLabel || "").trim().slice(0, 20)}"`);
    }
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) out.set("w", "PAGE-WIDER " + document.documentElement.scrollWidth);
  return [...out.values()].slice(0, 25);
})()
