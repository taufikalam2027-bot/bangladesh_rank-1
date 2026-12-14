(function initLoadingApp() {
  const overlay = document.getElementById("intro-overlay");
  if (!overlay) return;

  const cfg = (window.BRO && window.BRO.CONFIG) || {};
  const first = cfg.firstSlide || "";
  const three = Array.isArray(cfg.threeSlides) ? cfg.threeSlides.slice(0, 3) : [];
  while (three.length < 3) three.push("");
  const big = cfg.bigLoadingSlide || "";
  const intro = [first, ...three, big];

  overlay.innerHTML = `
    <div id="bro-intro-stage" aria-label="Bangladesh Rank One intro">
      <div id="bro-slide-frame"></div>
    </div>
    <style>
      #bro-intro-stage {
        position:fixed; inset:0; z-index:100; overflow:hidden;
        background:#050708; transform:translateY(0);
        transition:transform 900ms cubic-bezier(.76,0,.24,1);
      }
      #bro-intro-stage.bro-swipe-out { transform:translateY(105%); }
      #bro-intro-stage.bro-swipe-in { transform:translateY(-105%); }
      #bro-slide-frame { position:absolute; inset:0; display:grid; place-items:center; }
      #bro-slide-frame img { width:100%; height:100%; object-fit:cover; display:block; }
      .bro-empty-slide { width:100%; height:100%; background:#050708; }
      #bro-loading-panel {
        position:absolute; left:50%; bottom:5.5%; transform:translateX(-50%);
        width:min(480px,88vw); padding:16px 18px; color:#f3f4f6;
        background:rgba(5,10,12,.82); border:1px solid rgba(255,255,255,.18);
        border-radius:8px; backdrop-filter:blur(12px);
        font:500 13px/1.5 'Segoe UI',sans-serif;
      }
      #bro-loading-title { display:flex; justify-content:space-between; gap:12px; margin-bottom:9px; }
      #bro-loading-track { height:5px; background:#293238; overflow:hidden; }
      #bro-loading-fill { width:0%; height:100%; background:#d6d9d7; transition:width .18s linear; }
      #bro-loading-name { font-size:12px; letter-spacing:2px; color:#d1d5db; margin-bottom:5px; }
    </style>
  `;

  const stage = document.getElementById("bro-intro-stage");
  const frame = document.getElementById("bro-slide-frame");
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  function renderSlide(src) {
    frame.innerHTML = "";
    if (src) {
      const img = document.createElement("img");
      img.alt = "Bangladesh Rank One intro";
      img.src = src;
      img.onerror = () => {
        frame.innerHTML = '<div class="bro-empty-slide"></div>';
      };
      frame.appendChild(img);
    } else {
      const blank = document.createElement("div");
      blank.className = "bro-empty-slide";
      frame.appendChild(blank);
    }
  }

  async function playIntro() {
    for (let i = 0; i < intro.length; i++) {
      renderSlide(intro[i]);
      stage.classList.remove("bro-swipe-out");
      stage.classList.add("bro-swipe-in");
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      stage.classList.remove("bro-swipe-in");
      await wait(i === 4 ? 1800 : 2200);
      if (i < intro.length - 1) {
        stage.classList.add("bro-swipe-out");
        await wait(920);
      }
    }
    await startLoading();
  }

  async function startLoading() {
    renderSlide("");
    frame.innerHTML = `
      <div id="bro-loading-panel">
        <div id="bro-loading-name">BANGLADESH RANK ONE</div>
        <div id="bro-loading-title"><span>গেম লোড হচ্ছে...</span><span id="bro-load-pct">0%</span></div>
        <div id="bro-loading-track"><div id="bro-loading-fill"></div></div>
      </div>`;
    stage.classList.remove("bro-swipe-out","bro-swipe-in");

    const audio = document.getElementById("anthem-audio");
    if (audio && cfg.nationalAnthemUrl) {
      audio.src = cfg.nationalAnthemUrl;
      audio.volume = 0.32;
      audio.play().catch(() => {});
    }

    const fill = document.getElementById("bro-loading-fill");
    const pctText = document.getElementById("bro-load-pct");
    const duration = 9000;
    const started = performance.now();
    await new Promise(resolve => {
      function tick(now) {
        const pct = Math.min(100, ((now - started) / duration) * 100);
        fill.style.width = pct.toFixed(0) + "%";
        pctText.textContent = Math.floor(pct) + "%";
        if (pct < 100) requestAnimationFrame(tick);
        else resolve();
      }
      requestAnimationFrame(tick);
    });

    if (audio) audio.pause();
    stage.classList.add("bro-swipe-out");
    await wait(920);
    stage.style.display = "none";
    const hud = document.getElementById("hud");
    if (hud) hud.style.display = "block";
  }

  playIntro();
})();
