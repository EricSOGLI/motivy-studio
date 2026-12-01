      const tl = gsap.timeline({ paused: true });

      // Entrées et sorties réutilisables (toujours fromTo : lecture et recherche dans le temps sûres)
      function enter(sel, t, from) {
        const f = Object.assign({ opacity: 0, x: 0, y: 0 }, from || {});
        tl.fromTo(sel, f, { opacity: 1, x: 0, y: 0, duration: 0.5, ease: "power3.out", immediateRender: true }, t);
      }
      function leave(sel, t) {
        tl.fromTo(sel, { opacity: 1, y: 0 }, { opacity: 0, y: -14, duration: 0.35, ease: "power2.in", immediateRender: false }, t);
      }
      function blurIn(sel, t, d) {
        tl.fromTo(sel, { opacity: 0, filter: "blur(16px)", scale: 1.04 },
          { opacity: 1, filter: "blur(0px)", scale: 1, duration: d || 0.7, ease: "expo.out" }, t);
      }
      function cardIn(sel, t) {
        tl.fromTo(sel, { opacity: 0, x: 60, filter: "blur(8px)" },
          { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.55, ease: "expo.out" }, t);
      }
      function colIn(sel, t) {
        tl.fromTo(sel, { opacity: 0, y: 50, filter: "blur(12px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "expo.out" }, t);
      }
      function itemIn(sel, t) {
        tl.fromTo(sel, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.45, ease: "back.out(1.6)" }, t);
      }
      function badgeIn(sel, t) {
        tl.fromTo(sel, { opacity: 0, y: 40, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.8)" }, t);
      }
      function slamIn(sel, t) {
        tl.fromTo(sel, { opacity: 0, scale: 1.6, filter: "blur(10px)" },
          { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.35, ease: "expo.out" }, t);
      }
      function drawIcon(sel, t) {
        document.querySelectorAll(sel + " path, " + sel + " circle").forEach((el, i) => {
          const len = Math.ceil(el.getTotalLength() * 1.05);
          el.style.strokeDasharray = len;
          tl.fromTo(el, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" }, t + i * 0.12);
        });
      }
      function drawPath(sel, t, d) {
        const el = document.querySelector(sel);
        const len = Math.ceil(el.getTotalLength() * 1.05);
        el.style.strokeDasharray = len;
        tl.fromTo(el, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: d, ease: "power2.inOut" }, t);
      }

      // Compteur qui défile jusqu'à data-n
      function countTo(sel, t, d) {
        const el = document.querySelector(sel), n = +el.dataset.n, o = { v: 0 };
        tl.fromTo(o, { v: 0 }, { v: n, duration: d, ease: "power2.out", onUpdate: () => { el.textContent = Math.round(o.v); } }, t);
      }
      // Texte tapé lettre par lettre
      function typeIn(sel, t, d) {
        const el = document.querySelector(sel), s = el.textContent, o = { v: 0 };
        el.textContent = "";
        tl.fromTo(o, { v: 0 }, { v: s.length, duration: d, ease: "none", onUpdate: () => { el.textContent = s.slice(0, Math.round(o.v)); } }, t);
      }

      // Sous-titres : un seul pilote pour tous les groupes, mot à mot
      const capEls = CAPS.map((c, i) => document.getElementById("cap" + i));
      const capWords = capEls.map((el) => Array.from(el.querySelectorAll(".w")));
      function renderCaptions(t) {
        for (let i = 0; i < CAPS.length; i++) {
          const c = CAPS[i];
          const el = capEls[i];
          const on = t >= c.s && t < c.e;
          el.style.opacity = on ? Math.min(1, (c.e - t) / 0.08) : 0;
          if (!on) continue;
          const ws = capWords[i];
          for (let k = 0; k < ws.length; k++) {
            const p = Math.max(0, Math.min(1, (t - c.w[k] + 0.03) / 0.16));
            const e = 1 - Math.pow(1 - p, 3);
            ws[k].style.opacity = 0.18 + 0.82 * e;
            ws[k].style.transform = "translateY(" + ((1 - e) * 10).toFixed(2) + "px)";
            ws[k].style.filter = e < 1 ? "blur(" + ((1 - e) * 5).toFixed(2) + "px)" : "none";
          }
        }
      }
      const capDriver = { t: 0 };
      tl.fromTo(capDriver, { t: 0 }, { t: TOTAL, duration: TOTAL, ease: "none", onUpdate: () => renderCaptions(capDriver.t) }, 0);

      // Grain de pellicule : position déterministe, change toutes les 2 images
      const grainPos = { k: 0 };
      tl.fromTo(grainPos, { k: 0 }, { k: Math.floor(TOTAL * 15), duration: TOTAL, ease: "none", onUpdate: () => {
        const k = Math.floor(grainPos.k);
        const g = document.getElementById("grain");
        g.style.backgroundPosition = ((k * 73) % 256) + "px " + ((k * 151) % 256) + "px";
      } }, 0);
