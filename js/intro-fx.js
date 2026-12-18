/* Aestum — intro: the logo arrives as liquid light, colours pulled apart, and settles until it stands straight.
   Drawn on one canvas from a single function of time, so any moment can be rendered on its own. */
(function () {
  "use strict";
  const DUR = 1.1;             // seconds, whole intro: a flash, not a scene
  const OUT = 1.04;            // the logo lets go in a few frames; the page then comes up on the same background
  const TAU = Math.PI * 2;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (u) => u * u * (3 - 2 * u);
  const outBack = (u) => { const c = 1.9; const v = u - 1; return 1 + (c + 1) * v * v * v + c * v * v; };

  function create(canvas, logo) {
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, lw = 0, lh = 0, diag = 0;
    let base, chan = [], tmp, tctx;
    const PAD = 150;

    function channel(color) {
      const c = document.createElement("canvas"); c.width = base.width; c.height = base.height;
      const x = c.getContext("2d");
      x.drawImage(base, 0, 0);
      x.globalCompositeOperation = "multiply"; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
      x.globalCompositeOperation = "destination-in"; x.drawImage(base, 0, 0);
      return c;
    }

    let cap = 2;
    function resize(maxDpr) {
      if (maxDpr) cap = maxDpr;
      dpr = Math.min(window.devicePixelRatio || 1, cap);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      cx = W / 2; cy = H * 0.45; diag = Math.hypot(W, H);
      lw = Math.min(780, W * 0.8); lh = lw * logo.naturalHeight / logo.naturalWidth;
      base = document.createElement("canvas"); base.width = Math.round(lw * dpr); base.height = Math.round(lh * dpr);
      const b = base.getContext("2d"); b.imageSmoothingQuality = "high"; b.drawImage(logo, 0, 0, base.width, base.height);
      chan = [channel("#ff0000"), channel("#00ff00"), channel("#0000ff")];
      tmp = document.createElement("canvas"); tmp.width = Math.round((lw + 2 * PAD) * dpr); tmp.height = Math.round((lh + 2 * PAD) * dpr);
      tctx = tmp.getContext("2d");
    }

    /* the brand star: four long rays, four short ones */
    function star(x, y, R, alpha, short, rot) {
      if (alpha <= 0.003 || R <= 0.2) return;
      ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot);
      ctx.globalAlpha = Math.min(1, alpha); ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 - Math.PI / 2, tip = k % 2 ? R * short : R, inn = R * 0.085;
        const ai = a + TAU / 16;
        if (k === 0) ctx.moveTo(Math.cos(a) * tip, Math.sin(a) * tip); else ctx.lineTo(Math.cos(a) * tip, Math.sin(a) * tip);
        ctx.lineTo(Math.cos(ai) * inn, Math.sin(ai) * inn);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }

    function glowDisc(x, y, rx, ry, stops, alpha) {
      if (alpha <= 0.003) return;
      ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry); ctx.globalAlpha = Math.min(1, alpha);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      for (const [o, c] of stops) g.addColorStop(o, c);
      ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
    }
    const WHITE = [[0, "rgba(255,255,255,1)"], [0.25, "rgba(255,255,255,.55)"], [1, "rgba(255,255,255,0)"]];
    const HALO = [[0, "rgba(226,222,255,.5)"], [0.3, "rgba(184,212,255,.3)"], [0.62, "rgba(255,196,238,.1)"], [1, "rgba(255,255,255,0)"]];
    const IRIS = [[0, "rgba(255,255,255,1)"], [0.22, "rgba(236,226,255,.82)"], [0.5, "rgba(176,214,255,.34)"], [0.78, "rgba(255,190,236,.1)"], [1, "rgba(255,255,255,0)"]];

    /* the logo as liquid: the three colour channels are laid into one buffer in thin strips pushed sideways
       (each channel a little differently), then that buffer is drawn in strips pushed up and down */
    function liquid(amp, ph, chroma, X0, Y0, SX, SY) {
      const q = amp > 14 ? 1 : dpr, s = amp > 14 ? 3 : 2, sw = chan[0].width;
      const fw = lw + 2 * PAD, fh = lh + 2 * PAD;
      tctx.setTransform(1, 0, 0, 1, 0, 0); tctx.globalCompositeOperation = "source-over"; tctx.clearRect(0, 0, fw * q + 2, fh * q + 2);
      tctx.globalCompositeOperation = "lighter";
      for (let c = 0; c < 3; c++) {
        const k = c === 0 ? 1.14 : c === 1 ? 1 : 0.86, p = ph + (c === 0 ? 0.013 : c === 1 ? 0 : -0.017), ox = (c - 1) * chroma, oy = (c - 1) * chroma * 0.22;
        for (let y = 0; y < lh; y += s) {
          const dx = amp * k * (0.62 * Math.sin(y * 0.021 + p * 6.1) + 0.38 * Math.sin(y * 0.057 - p * 9.3 + 1.7));
          tctx.drawImage(chan[c], 0, y * dpr, sw, s * dpr, (PAD + dx + ox) * q, (PAD + y + oy) * q, lw * q, s * q);
        }
      }
      const s2 = amp > 14 ? 4 : 3, hh = fh * SY;
      for (let x = 0; x < fw; x += s2) {
        const dy = amp * 0.85 * (0.6 * Math.sin(x * 0.013 + ph * 5.2 + 0.6) + 0.4 * Math.sin(x * 0.041 - ph * 7.7));
        ctx.drawImage(tmp, x * q, 0, s2 * q, fh * q, X0 + (x - PAD) * SX, Y0 - PAD * SY + dy, s2 * SX + 0.6, hh);
      }
    }

    function render(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
      ctx.fillStyle = "#0A0A0C"; ctx.fillRect(0, 0, W, H);
      const out = clamp((t - OUT) / (DUR - OUT), 0, 1);
      ctx.globalCompositeOperation = "lighter";

      /* ── light: a haze over the whole frame, a glow behind the logo, a thin line across; all of it thins out ── */
      const hit = Math.exp(-t / 0.14);
      const g = 1 - ease(clamp((t - 0.5) / 0.42, 0, 1));              // all light is gone by 0.92 s: the end is the bare page colour
      glowDisc(cx, cy, diag * 0.75, diag * 0.75, HALO, 0.8 * Math.exp(-t / 0.5) * g);
      glowDisc(cx, cy, lw * 0.72, lh * 1.5, HALO, (0.35 + 0.6 * Math.exp(-t / 0.5)) * g);
      glowDisc(cx, cy, lw * (0.75 + 0.5 * hit), lh * (1.5 + 1.6 * hit), HALO, 1.1 * hit);
      glowDisc(cx, cy, W * 1.1, 2, WHITE, 0.7 * Math.exp(-t / 0.45) * g);

      /* ── the logo: liquid and split into colours at first, then it settles and stays straight ── */
      const sc = lw / 780;                                              // a small logo bends and splits proportionally less
      const amp = 24 * sc * Math.pow(1 - clamp(t / 0.8, 0, 1), 2.2), chroma = 20 * sc * Math.pow(1 - clamp(t / 0.85, 0, 1), 2.2);   // both reach zero: after that nothing moves
      const X0 = cx - lw / 2, Y0 = cy - lh / 2;
      ctx.globalAlpha = 1 - out;                                      // the last frames: the logo lets go
      if (amp < 0.2 && chroma < 0.2) {
        ctx.globalCompositeOperation = "source-over"; ctx.drawImage(base, X0, Y0, lw, lh); ctx.globalCompositeOperation = "lighter";
      } else {
        liquid(amp, (t + 1.31) * 0.55, chroma, X0, Y0, 1, 1);
      }

      /* ── the logo's own star flares once, right at the start ── */
      const u = (t + 0.06) / 0.4;
      if (u < 1) {
        const k = Math.sin(Math.min(1, u * 1.25) * Math.PI), px = cx + (0.414 - 0.5) * lw, py = cy + (0.15 - 0.5) * lh;
        glowDisc(px, py, lh * 0.56 * k, lh * 0.56 * k, IRIS, 0.45 * k);
        ctx.fillStyle = "#fff"; star(px, py, lh * 0.62 * outBack(clamp(u * 1.6, 0, 1)) * (0.4 + 0.6 * k), k * 1.2, 0.42, 0);
      }

      // it opens on pure white, the whole screen, and the picture comes out of it
      const f = t < 0.04 ? 1 : Math.pow(1 - clamp((t - 0.04) / 0.3, 0, 1), 2);
      if (f > 0.004) { ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = f; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H); }

      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      return 1;                        // opacity of the whole overlay
    }

    resize();
    return { render, resize, duration: DUR };
  }

  window.AestumIntroFx = { create, duration: DUR };
})();
