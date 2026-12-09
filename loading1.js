(function initLoadingApp() {
  const overlay = document.getElementById("intro-overlay");
  if (!overlay) return;

  overlay.innerHTML = `
    <div id="bro-load-wrap" style="
      position:relative; width:100vw; height:100vh; overflow:hidden;
      background:radial-gradient(circle at center, #064e3b 0%, #020617 85%);
      display:flex; flex-direction:column; align-items:center; justify-content:center;">
      
      <img id="bro-cover-img" src="assets/loading_cover.jpeg" alt="Bangladesh Rank One"
        style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover;
               animation: broZoom 14s ease-in-out infinite alternate; opacity:0.92;"
        onerror="this.style.display='none'; document.getElementById('bro-svg-fallback').style.display='flex';" />

      <div id="bro-svg-fallback" style="
        display:none; flex-direction:column; align-items:center; justify-content:center;
        width:92%; max-width:860px; padding:48px 28px; border-radius:18px;
        border:2px solid rgba(255,255,255,0.18);
        background:linear-gradient(135deg, rgba(0,106,78,0.92), rgba(15,23,42,0.94));
        box-shadow:0 25px 70px rgba(0,0,0,0.85); text-align:center;">
        <div style="width:160px; height:96px; background:#006a4e; border-radius:8px; position:relative;
                    display:flex; align-items:center; justify-content:center; margin-bottom:20px;
                    box-shadow:0 10px 30px rgba(0,0,0,0.5);">
          <div style="width:54px; height:54px; background:#f42a41; border-radius:50%;"></div>
        </div>
        <h1 style="font-size:44px; font-weight:900; letter-spacing:2px; color:#fff;
                   text-shadow:0 4px 20px rgba(0,0,0,0.9);">বাংলাদেশ র‍্যাংক ওয়ান</h1>
        <p style="font-size:15px; color:#fde047; margin-top:6px; letter-spacing:3px;">
          BANGLADESH RANK ONE • ১৯৭১ ও সবুজ প্রকৃতি
        </p>
      </div>

      <div style="position:absolute; bottom:38px; width:min(420px, 86vw); z-index:5;
                  background:rgba(0,0,0,0.65); padding:14px 18px; border-radius:12px;
                  backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,0.15);">
        <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:8px; color:#e2e8f0;">
          <span>লোডিং হচ্ছে... বাংলাদেশ র‍্যাংক ওয়ান</span>
          <span id="bro-load-pct">0%</span>
        </div>
        <div style="width:100%; height:8px; background:#1e293b; border-radius:99px; overflow:hidden;">
          <div id="bro-load-fill" style="width:0%; height:100%; background:linear-gradient(90deg,#006a4e,#f42a41,#facc15); transition:width 0.2s;"></div>
        </div>
      </div>
    </div>
    <style>
      @keyframes broZoom { from { transform: scale(1); } to { transform: scale(1.08); } }
    </style>
  `;

  if (window.BRO && window.BRO.CONFIG && !window.BRO.CONFIG.bigLoadingSlide) {
    window.BRO.CONFIG.bigLoadingSlide = "assets/loading_cover.jpeg";
  }

  let pct = 0;
  const fill = document.getElementById("bro-load-fill");
  const pctText = document.getElementById("bro-load-pct");
  const hud = document.getElementById("hud");

  const timer = setInterval(() => {
    pct += 5;
    if (fill) fill.style.width = pct + "%";
    if (pctText) pctText.textContent = pct + "%";

    if (pct >= 100) {
      clearInterval(timer);
      setTimeout(() => {
        overlay.classList.add("swipe-down");
        setTimeout(() => {
          overlay.classList.add("hidden");
          if (hud) hud.style.display = "block";
        }, 850);
      }, 400);
    }
  }, 120);
})();
