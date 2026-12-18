/* Aestum — rendering, horizontal travel, release detail, intro, SoundCloud playback */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const roman = (n) => {
    const m = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
    let o = ""; for (const [v, s] of m) while (n >= v) { o += s; n -= v; } return o;
  };
  const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
  const q = new URLSearchParams(location.search);

  /* ── render ── */
  RELEASES.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)); // newest first
  const SOCIAL = [["SoundCloud", LINKS.soundcloud], ["Instagram", LINKS.instagram], ["Bandcamp", LINKS.bandcamp], ["Spotify", LINKS.spotify]];
  const socialHtml = SOCIAL.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("");
  $("#social").innerHTML = socialHtml;
  // end credits: every place the music lives, in alphabetical order
  $("#factLinks").innerHTML = [["Apple Music", LINKS.apple], ["Bandcamp", LINKS.bandcamp], ["Deezer", LINKS.deezer], ["Instagram", LINKS.instagram],
    ["SoundCloud", LINKS.soundcloud], ["Spotify", LINKS.spotify], ["Tidal", LINKS.tidal]]
    .sort((a, b) => a[0].localeCompare(b[0])).map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("");

  // two pieces of information on one line: each in its own element, parted by one fixed space
  // that CSS draws (--gap); no character stands between them
  const pair = (...parts) => `<span class="pair">${parts.filter(Boolean).map((x) => `<span>${x}</span>`).join("")}</span>`;

  // list: title / year + format / label
  $("#relList").innerHTML = RELEASES.map((r, i) => `
    <li data-id="${r.id}" style="--i:${i}"><a href="#${r.id}">${icon("star")}<b>${esc(r.title)}</b><span>${pair(r.year, esc(r.type))}</span><span>${esc(r.label)}</span></a></li>`).join("");

  $("#mixList").innerHTML = MIXES.map((m, i) => `
    <li data-m="${i}" style="--i:${i}">
      <img src="${m.cover}" alt="" loading="lazy">
      <span class="date">${m.date}</span>
      <span class="t">${esc(m.title)}</span>
      <span class="host">${esc(m.host)}</span>
      <span class="d">${m.d}</span>
      <span class="ic">${icon("play")}${icon("star")}</span>
    </li>`).join("");

  // echoes: pictures only, the caption shows on hover; videos open across the whole screen, links in a new window
  const echoHtml = (a, i, row, n) => {
    const li = i >= row.length / 2 ? `<li class="r" style="--i:${n}">` : `<li style="--i:${n}">`; // captions in the right half of a row run leftwards
    const img = a.image || (a.yt ? `assets/echoes/${a.yt}.jpg` : "");
    const href = a.yt ? `https://www.youtube.com/watch?v=${a.yt}` : a.url || a.image || "";
    const open = a.yt ? ` data-yt="${a.yt}"` : !a.url && a.image ? ` data-img="${a.image}"` : "";
    // caption: title + kind; a note that already names the kind stands in for it
    const lt = a.type.toLowerCase(), ln = (a.note || "").toLowerCase();
    const kind = !a.note || ln === lt ? a.type : ln.includes(lt) ? a.note : `${a.type}, ${a.note}`;
    const [w, h] = a.size || (a.yt ? [1280, 720] : []);
    const inner = `
      <span class="thumb${img ? "" : " none"}">${img ? `<img${a.whole ? ` class="whole"` : ""} src="${img}"${w ? ` width="${w}" height="${h}"` : ""} alt="${esc(a.type)}: ${esc(a.title)}" loading="lazy">` : `<b>${esc(a.title)}</b>`}</span>
      <span class="cap">${pair(esc(a.title), esc(kind))}</span>`;
    return href
      ? `${li}<a class="echo" href="${esc(href)}" target="_blank" rel="noopener"${open} data-title="${esc(a.title)}">${inner}</a></li>`
      : `${li}<span class="echo" tabindex="0">${inner}</span></li>`;
  };
  // five to a row, three rows; beyond fifteen the rows grow longer instead
  const perRow = Math.max(5, Math.ceil(ECHOES.length / 3));
  const rows = []; for (let i = 0; i < ECHOES.length; i += perRow) rows.push(ECHOES.slice(i, i + perRow));
  $("#echoList").innerHTML = rows.map((r, ri) => `<ol class="echo-row">${r.map((a, i) => echoHtml(a, i, r, ri * perRow + i)).join("")}</ol>`).join("");

  const today = new Date().toISOString().slice(0, 10);
  // shows: venue. place in the serif / date + set in the mono; each column newest first
  const setName = (n) => (/^dj$/i.test(n) ? "DJ set" : n);
  const showRow = (d, i) => { const [y, m, day] = d.date.split("-"); return `
    <li style="--i:${i}"><b>${esc([d.venue.replace(/\.$/, "") + ".", [d.city, d.country].filter(Boolean).join(", ")].filter(Boolean).join(" "))}</b><span>${pair(`${day}.${m}.${y}`, d.note && esc(setName(d.note)))}</span></li>`; };
  const past = SHOWS.filter((d) => d.date < today).sort((a, b) => (a.date < b.date ? 1 : -1));
  const future = SHOWS.filter((d) => d.date >= today).sort((a, b) => (a.date < b.date ? 1 : -1));
  $("#showsFuture").innerHTML = future.map(showRow).join("") ||
    `<li><b>No dates announced</b><span>${pair("Booking", `<a href="mailto:${LINKS.email}">${LINKS.email}</a>`)}</span></li>`;
  $("#showsPast").innerHTML = past.map(showRow).join("") || `<li><b>No past shows listed</b></li>`;

  const names = { soundcloud: "SoundCloud", bandcamp: "Bandcamp", spotify: "Spotify" };
  const row = (k, v) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`;
  const detailHtml = (r, ri) => {
    const playable = r.tracks.some((t) => t.url);
    return `
    <div class="label rd-head"><button class="close" id="detailClose" type="button">Close<span aria-hidden="true"></span></button></div>
    <article class="release">
      <div class="r-text">
        <h2>${esc(r.title)}${r.subtitle ? `<br>${esc(r.subtitle)}` : ""}</h2>
        <p class="blurb">${esc(r.blurb)}</p>
      </div>
      <figure class="cover"><img src="${r.cover}" alt="${esc(r.title)} cover"></figure>
      <div class="r-info">
        <dl class="meta">
          ${row("Released", r.released)}
          ${row("Label", r.label)}
          ${r.cat !== "—" ? row("Cat. no.", r.cat) : ""}
          ${row("Format", r.format)}
          ${r.credits.map(([k, v]) => row(k, v)).join("")}
        </dl>
        <ol class="tracks">
          ${r.tracks.map((t, ti) => `
          <li data-r="${ri}" data-t="${ti}" class="${t.url ? "" : "mute"}">
            <span class="n"><span>${roman(ti + 1)}</span>${icon("star")}</span>
            <span class="t">${esc(t.t)}${t.f ? ` <em>${esc(t.f)}</em>` : ""}</span>
            <span class="d">${t.d}</span>
          </li>`).join("")}
        </ol>
        <div class="actions">
          ${playable ? `<button class="play" data-r="${ri}">${icon("play")}Play</button>` : ""}
          ${Object.entries(r.links).map(([k, u]) => `<a href="${u}" target="_blank" rel="noopener">${names[k]}</a>`).join("")}
        </div>
      </div>
    </article>`;
  };

  /* ── horizontal travel: scroll down, the strip moves right to left ── */
  const strip = $("#strip"), panels = $$(".panel"), tl = $("#tl"), tlFill = $("#tlFill");
  const disc = $("#discography"), relPanel = $("#release");
  const wide = matchMedia("(min-width: 861px)");
  let max = 0, horiz = false, anchor = null;

  const setSection = (id) => {
    if (document.body.dataset.at === id) return;
    document.body.dataset.at = id;
    $$(".nav a").forEach((a) => a.classList.toggle("on", a.dataset.sec === id));
  };
  const onScroll = () => {
    const x = horiz ? Math.min(scrollY, max) : 0;
    if (horiz) strip.style.transform = `translate3d(${-x}px,0,0)`;
    let at = "releases", last = at;
    for (const p of panels) {
      if (p.hidden) continue;
      const start = horiz ? p.offsetLeft - x : p.getBoundingClientRect().top;
      if (start < (horiz ? innerWidth : innerHeight) * 0.45) at = p.dataset.sec;
      last = p.dataset.sec;
    }
    if (horiz && x >= max - 2) at = last;
    setSection(at);
    tlFill.style.width = (max ? (x / max) * 100 : 0) + "%";
  };
  const layout = () => {
    horiz = wide.matches;
    // as many list rows as fit the height; more entries flow into further columns of equal length
    $$(".rel-list").forEach((list) => {
      const item = list.firstElementChild;
      list.style.removeProperty("--rows");
      if (!horiz || !item) return;
      const avail = innerHeight - list.getBoundingClientRect().top - parseFloat(getComputedStyle(list.closest(".panel")).paddingBottom);
      const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
      const fit = Math.max(1, Math.floor((avail + gap) / (item.offsetHeight + gap))), n = list.children.length;
      list.style.setProperty("--rows", Math.ceil(n / Math.ceil(n / fit)));
    });
    // an open release takes what the list leaves of the screen
    strip.style.setProperty("--disc-w", disc.offsetWidth + "px");
    if (!horiz) { document.body.style.height = ""; strip.style.transform = ""; max = 0; onScroll(); return; }
    max = Math.max(0, strip.scrollWidth - innerWidth);
    document.body.style.height = max + innerHeight + "px";
    $$("b", tl).forEach((b) => b.remove());
    panels.forEach((p) => {
      if (p.hidden || p === relPanel || !max) return;
      const b = document.createElement("b"); b.style.left = Math.min(100, (p.offsetLeft / max) * 100) + "%"; tl.appendChild(b);
    });
    // a place opened by a direct link stays put while fonts and pictures settle
    if (anchor) { if (anchor === openId) scrollTo(0, Math.min(home(), max)); else goTo(anchor, false); }
    onScroll();
  };
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach((ev) => addEventListener(ev, () => { anchor = null; }, { passive: true, capture: true }));
  const goTo = (id, smooth = true) => {
    const behavior = smooth ? "smooth" : "auto";
    if (id === "top") return scrollTo({ top: 0, behavior });
    const p = document.getElementById(id); if (!p || p.hidden) return;
    if (horiz) scrollTo({ top: Math.min(p.offsetLeft, max), behavior });
    else scrollTo({ top: p.getBoundingClientRect().top + scrollY - $(".top").offsetHeight + 8, behavior });
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", layout);
  addEventListener("load", layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  // sideways wheel / trackpad swipes travel along the strip too
  addEventListener("wheel", (e) => {
    if (!horiz || lbOpen || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); scrollBy(0, e.deltaX);
  }, { passive: false });

  /* ── release detail: opens in the strip, right of the list, and pushes the rest of the feed along ── */
  const after = panels.slice(panels.indexOf(relPanel) + 1);
  let openId = null, lastPos = 0;
  // the panels after the detail glide from where they were to where they now are
  const glide = (dx) => {
    if (!horiz || !dx) return;
    after.forEach((p) => { p.style.transition = "none"; p.style.transform = `translateX(${dx}px)`; });
    void strip.offsetWidth;
    after.forEach((p) => { p.style.transition = ""; p.style.transform = ""; });
  };
  // list at the left edge; on a screen too narrow for list + release, the release wins
  const home = () => Math.max(disc.offsetLeft, relPanel.hidden ? 0 : relPanel.offsetLeft + relPanel.offsetWidth - innerWidth);
  const openDetail = (id, smooth = true) => {
    const ri = RELEASES.findIndex((r) => r.id === id); if (ri < 0) return false;
    const fresh = !openId, before = after[0].offsetLeft;
    relPanel.innerHTML = detailHtml(RELEASES[ri], ri);
    $$("#relList li").forEach((li) => li.classList.toggle("on", li.dataset.id === id));
    openId = id; document.body.classList.add("detail-open"); relPanel.hidden = false;
    layout();
    if (fresh) {
      glide(before - after[0].offsetLeft);
      relPanel.classList.add("enter"); void relPanel.offsetWidth; relPanel.classList.remove("enter");
    }
    paint(lastPos);
    if (horiz) scrollTo({ top: Math.min(home(), max), behavior: smooth ? "smooth" : "auto" });
    else scrollTo({ top: relPanel.getBoundingClientRect().top + scrollY - $(".top").offsetHeight + 8, behavior: smooth ? "smooth" : "auto" });
    return true;
  };
  const closeDetail = () => {
    if (!openId) return;
    const x = scrollY, before = after[0].offsetLeft, top = relPanel.getBoundingClientRect().top;
    openId = null; document.body.classList.remove("detail-open"); relPanel.hidden = true; relPanel.innerHTML = "";
    $$("#relList li.on").forEach((li) => li.classList.remove("on"));
    layout();
    if (history.replaceState) history.replaceState(null, "", "#discography");
    if (!horiz) { if (top < innerHeight * 0.6) goTo("discography", false); return; }
    const dx = before - after[0].offsetLeft;
    if (x >= before - innerWidth * 0.5) scrollTo(0, Math.max(0, x - dx)); // further along the feed: keep what is on screen in place
    else { glide(dx); scrollTo({ top: Math.min(disc.offsetLeft, max), behavior: "smooth" }); }
  };

  const route = (smooth) => {
    let id = decodeURIComponent(location.hash.slice(1));
    // the section used to be called Appearance: old links land on Echoes
    if (/^appearances?$/i.test(id)) { id = "echoes"; history.replaceState(null, "", "#echoes"); }
    if (!smooth) anchor = id || null;
    if (RELEASES.some((r) => r.id === id)) return openDetail(id, smooth);
    if (id) goTo(id, smooth);
  };
  // a link to a place on the page must never scroll the stage itself: only the strip travels
  const stage = $("#stage");
  stage.addEventListener("scroll", () => { stage.scrollLeft = 0; stage.scrollTop = 0; });
  addEventListener("hashchange", () => route(true));
  document.addEventListener("click", (e) => {
    if (e.target.closest("#detailClose")) return closeDetail();
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    const id = a.getAttribute("href").slice(1);
    if (id === openId) return closeDetail(); // the open release closes on a second click
    if (location.hash.slice(1) === id) route(true); else location.hash = id;
  });

  /* ── lightbox: Echoes videos and images across the whole screen ── */
  const lb = $("#lightbox"), lbFrame = $("#lbFrame");
  let lbOpen = false;
  const openLb = (a) => {
    if (widget && playing) widget.pause();
    const yt = a.dataset.yt, title = esc(a.dataset.title || "");
    lbFrame.className = "lb-frame" + (yt ? " video" : "");
    lbFrame.style.backgroundImage = yt ? `url(assets/echoes/${yt}.jpg)` : "";
    lbFrame.innerHTML = yt
      ? `<iframe src="https://www.youtube-nocookie.com/embed/${yt}?autoplay=${q.has("still") ? 0 : 1}&rel=0" title="${title}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`
      : `<img src="${a.dataset.img}" alt="${title}">`;
    lbOpen = true; document.body.classList.add("lb-open"); lb.setAttribute("aria-hidden", "false");
    $("#lbClose").focus({ preventScroll: true }); // keep the keyboard on the page so Esc closes
  };
  const closeLb = () => {
    if (!lbOpen) return;
    lbOpen = false; document.body.classList.remove("lb-open"); lb.setAttribute("aria-hidden", "true");
    lbFrame.innerHTML = ""; lbFrame.style.backgroundImage = "";
  };
  $("#lbClose").addEventListener("click", closeLb);
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-yt], a[data-img]");
    if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); openLb(a); }
  });

  /* ── player (SoundCloud widget, driven by our own controls) ── */
  const queue = [];
  RELEASES.forEach((r, ri) => r.tracks.forEach((t, ti) => t.url && queue.push({ ...t, from: r.title, key: `r${ri}-${ti}`, ri, ti })));
  MIXES.forEach((m, i) => queue.push({ t: m.title, d: m.d, url: m.url, from: m.host, key: `m${i}` }));

  const ui = { title: $("#plTitle"), from: $("#plFrom"), time: $("#plTime"), fill: $("#plFill"), icon: $("#plIcon"), btn: $("#plBtn") };
  let cur = -1, playing = false, widget = null, dur = 0;
  const fmt = (ms) => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

  function paint(pos = 0) {
    lastPos = pos;
    const it = queue[cur < 0 ? 0 : cur];
    ui.title.textContent = it.t + (it.f ? ` (${it.f})` : "");
    ui.from.textContent = it.from;
    ui.icon.setAttribute("href", playing ? "#pause" : "#play");
    ui.btn.setAttribute("aria-label", playing ? "Pause" : "Play");
    const p = dur ? Math.min(100, (pos / dur) * 100) : 0;
    ui.fill.style.width = p + "%";
    ui.time.textContent = cur < 0 ? it.d : `${fmt(pos)} / ${dur ? fmt(dur) : it.d}`;
    $$("li.playing").forEach((li) => li.classList.remove("playing"));
    if (cur < 0) return;
    const li = it.ri !== undefined ? $(`.tracks li[data-r="${it.ri}"][data-t="${it.ti}"]`) : $(`.mixlist li[data-m="${it.key.slice(1)}"]`);
    if (li) li.classList.add("playing");
  }

  const loadApi = () => new Promise((ok, no) => {
    if (window.SC && window.SC.Widget) return ok();
    const s = document.createElement("script");
    s.src = "https://w.soundcloud.com/player/api.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s);
  });

  const play = async (i) => {
    cur = (i + queue.length) % queue.length; dur = 0; playing = true; paint(0);
    try { await loadApi(); } catch { location.href = queue[cur].url; return; }
    const src = "https://w.soundcloud.com/player/?auto_play=true&url=" + encodeURIComponent(queue[cur].url);
    if (!widget) {
      const f = document.createElement("iframe");
      f.allow = "autoplay; encrypted-media"; f.src = src; f.title = "SoundCloud player"; f.tabIndex = -1;
      $("#scHost").appendChild(f);
      widget = SC.Widget(f);
      widget.bind(SC.Widget.Events.PLAY_PROGRESS, (e) => paint(e.currentPosition));
      widget.bind(SC.Widget.Events.PLAY, () => { playing = true; widget.getDuration((d) => { dur = d; }); });
      widget.bind(SC.Widget.Events.PAUSE, () => { playing = false; widget.getPosition((p) => paint(p)); });
      widget.bind(SC.Widget.Events.FINISH, () => play(cur + 1));
    } else {
      widget.load(queue[cur].url, { auto_play: true });
    }
  };
  // the hidden widget grabs keyboard focus when it is told to play or pause; hand it back to the page
  addEventListener("blur", () => setTimeout(() => {
    const el = document.activeElement;
    if (!el || !el.closest("#scHost")) return;
    el.blur(); if (lbOpen) $("#lbClose").focus({ preventScroll: true });
  }, 0));
  const toggle = () => { if (cur < 0 || !widget) return play(Math.max(cur, 0)); widget.toggle(); };

  ui.btn.addEventListener("click", toggle);
  $("#plLine").addEventListener("click", (e) => {
    if (!widget || !dur) return;
    const r = e.currentTarget.getBoundingClientRect();
    widget.seekTo(((e.clientX - r.left) / r.width) * dur);
  });
  document.addEventListener("click", (e) => {
    const li = e.target.closest(".tracks li:not(.mute), .mixlist li");
    if (li) {
      const key = li.dataset.m !== undefined ? `m${li.dataset.m}` : `r${li.dataset.r}-${li.dataset.t}`;
      const i = queue.findIndex((x) => x.key === key);
      return i === cur && widget ? toggle() : play(i);
    }
    const b = e.target.closest(".actions .play");
    if (b) return play(queue.findIndex((x) => x.ri === +b.dataset.r));
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea")) return;
    if (e.code === "Space") { e.preventDefault(); toggle(); }
    if (e.code === "Escape") { if (lbOpen) return closeLb(); closeDetail(); }
    if (lbOpen) return;
    if (horiz && (e.code === "ArrowRight" || e.code === "ArrowLeft")) {
      e.preventDefault(); scrollBy({ top: (e.code === "ArrowRight" ? 1 : -1) * innerWidth * 0.5, behavior: "smooth" });
    }
  });

  // static preview of the playing state: ?demo=stellae:3:31  (or mixes:2:38)
  const demo = q.get("demo");
  if (demo) {
    const [rid, n, pct] = demo.split(":");
    const ri = RELEASES.findIndex((r) => r.id === rid);
    cur = rid === "mixes" ? queue.findIndex((x) => x.key === `m${+n - 1}`) : queue.findIndex((x) => x.ri === ri && x.ti === +n - 1);
    playing = true;
    const [m, s] = queue[cur].d.split(":").map(Number);
    dur = (m * 60 + s) * 1000;
    paint((dur * +pct) / 100);
  } else paint();

  layout();
  route(false);
  // once the page has come up, the staging is taken off again
  const unboot = () => setTimeout(() => document.documentElement.classList.remove("boot"), 800);
  if (document.documentElement.classList.contains("boot")) unboot();

  /* ── intro: the logo arrives twisted and split into colours, straightens, and the page cuts in ── */
  const intro = $("#intro"), root = document.documentElement;
  if (intro && root.classList.contains("intro-on")) {
    let over = false, raf = 0;
    const done = () => { root.classList.remove("intro-on"); intro.remove(); };
    const end = (fast) => {
      if (over) return;
      over = true; root.classList.add("boot"); unboot();                // the page comes up as the intro lets go intro.style.pointerEvents = "none"; cancelAnimationFrame(raf);
      removeEventListener("keydown", onKey, true); removeEventListener("wheel", onMove); removeEventListener("touchmove", onMove); removeEventListener("scroll", onScrolled);
      if (!fast || !intro.animate) return done();
      intro.animate([{ opacity: getComputedStyle(intro).opacity }, { opacity: 0 }], { duration: 120, fill: "forwards" }).onfinish = done;
    };
    // any key, scroll or click ends it at once; the action itself is carried out on the overview underneath
    const onKey = (e) => {
      if (["Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
      if (e.code === "Space") { e.preventDefault(); e.stopImmediatePropagation(); } // …except that Space does not start the music
      end(true);
    };
    const onMove = () => end(true);
    const onScrolled = () => { if (scrollY > 0) end(true); };
    addEventListener("keydown", onKey, true);
    addEventListener("wheel", onMove, { passive: true });
    addEventListener("touchmove", onMove, { passive: true });
    addEventListener("scroll", onScrolled, { passive: true });
    intro.addEventListener("click", (e) => {
      end(true);
      // a click that lands on the frame (menu, logo, player, links) goes through; elsewhere it only ends the intro
      const under = document.elementFromPoint(e.clientX, e.clientY);
      const hit = under && under.closest(".top a, .bar a, .bar button");
      if (hit) hit.click();
    });
    intro.addEventListener("animationend", (e) => { if (e.target === intro) end(false); });
    // wait for nothing but the logo
    const img = $("img", intro), canvas = $("#introFx");
    const go = () => {
      if (over) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.AestumIntroFx) return intro.classList.add("go");   // the still version, in CSS
      const fx = AestumIntroFx.create(canvas, img);
      let t0 = 0, n = 0, last = 0, slow = 0;
      const frame = (now) => {
        if (over) return;
        if (!t0) t0 = now;
        // a machine that cannot keep up gets a lighter canvas; the timing stays the same
        if (last && now - last > 40) slow++; last = now;
        if (++n === 10 && slow >= 5) fx.resize(1);
        const t = (now - t0) / 1000;
        if (t >= fx.duration) return end(false);
        intro.style.opacity = fx.render(t);
        raf = requestAnimationFrame(frame);
      };
      addEventListener("resize", () => { if (!over) fx.resize(); });
      raf = requestAnimationFrame(frame);
    };
    if (img.complete && img.naturalWidth) go();
    else { img.addEventListener("load", go); img.addEventListener("error", () => end(false)); }
  }
})();
