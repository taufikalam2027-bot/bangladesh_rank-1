window.BRO = window.BRO || {};

window.BRO.Textures1 = (function () {
  function makeCanvas(w, h, drawFn) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    drawFn(c.getContext("2d"), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
  }

  function hinoAK8JLivery() {
    return makeCanvas(1024, 512, (ctx, w, h) => {
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, h * 0.55, w, h * 0.14);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 66px sans-serif";
      ctx.fillText("HINO AK8J • ENA / GREEN LINE", 65, 230);
    });
  }

  function mercedesLivery() {
    return makeCanvas(1024, 512, (ctx, w, h) => {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#e11d48";
      ctx.fillRect(0, h * 0.62, w, h * 0.16);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 64px sans-serif";
      ctx.fillText("MERCEDES-BENZ • BANGLADESH", 55, 240);
    });
  }

  function tinRoofTexture() {
    return makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 16) {
        ctx.fillStyle = x % 32 === 0 ? "#64748b" : "#cbd5e1";
        ctx.fillRect(x, 0, 8, h);
      }
    });
  }

  function milestoneSign(text) {
    return makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#15803d";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 34px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(text, w / 2, h / 2 + 10);
    });
  }

  return { hinoAK8JLivery, mercedesLivery, tinRoofTexture, milestoneSign };
})();
