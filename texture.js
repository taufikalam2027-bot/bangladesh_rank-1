window.BRO = window.BRO || {};

window.BRO.Textures = (function () {
  function makeCanvas(w, h, drawFn) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    drawFn(c.getContext("2d"), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
  }

  function roadTexture() {
    const tex = makeCanvas(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#262626";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 4000; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.08)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
      ctx.fillStyle = "#facc15";
      ctx.fillRect(w / 2 - 6, 0, 12, h * 0.55);
      ctx.fillStyle = "#e5e7eb";
      ctx.fillRect(14, 0, 8, h);
      ctx.fillRect(w - 22, 0, 8, h);
    });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 45);
    return tex;
  }

  function busLivery(type) {
    return makeCanvas(1024, 512, (ctx, w, h) => {
      if (type === "shyamoli") {
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#0284c7";
        ctx.fillRect(0, h * 0.55, w, h * 0.25);
        ctx.fillStyle = "#16a34a";
        ctx.fillRect(0, h * 0.8, w, h * 0.2);
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 72px sans-serif";
        ctx.fillText("SHYAMOLI VOLVO B9R", 120, 240);
      } else {
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#16a34a";
        ctx.fillRect(0, h * 0.58, w, h * 0.22);
        ctx.fillStyle = "#fef08a";
        ctx.font = "bold 76px sans-serif";
        ctx.fillText("HANIF ENTERPRISE • AK1J", 75, 245);
      }
    });
  }

  function shopSign(text, bg) {
    return makeCanvas(512, 256, (ctx, w, h) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 8;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 46px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(text, w / 2, h / 2 + 15);
    });
  }

  return { roadTexture, busLivery, shopSign };
})();
