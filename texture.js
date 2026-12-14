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

  function asphaltTexture() {
    const tex = makeCanvas(1024, 1024, (ctx, w, h) => {
      ctx.fillStyle = "#303234"; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 26000; i++) {
        const shade = 90 + Math.floor(Math.random() * 70);
        ctx.fillStyle = `rgba(${shade},${shade},${shade},${Math.random() * 0.13})`;
        const size = Math.random() * 2.2 + 0.35;
        ctx.fillRect(Math.random() * w, Math.random() * h, size, size);
      }
      for (let i = 0; i < 18; i++) {
        ctx.strokeStyle = "rgba(12,14,15,0.18)";
        ctx.lineWidth = 1 + Math.random() * 2;
        ctx.beginPath();
        const x = Math.random() * w, y = Math.random() * h;
        ctx.moveTo(x, y);
        ctx.lineTo(x + (Math.random() - .5) * 90, y + Math.random() * 120);
        ctx.stroke();
      }
    });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 75);
    return tex;
  }

  function soilTexture() {
    const tex = makeCanvas(1024, 1024, (ctx, w, h) => {
      ctx.fillStyle = "#62774a"; ctx.fillRect(0, 0, w, h);
      const colors = ["rgba(37,75,39,0.16)", "rgba(135,132,74,0.18)", "rgba(170,157,104,0.12)", "rgba(25,59,35,0.12)"];
      for (let i = 0; i < 9000; i++) {
        ctx.fillStyle = colors[i % colors.length];
        const size = 2 + Math.random() * 18;
        ctx.beginPath();
        ctx.ellipse(Math.random() * w, Math.random() * h, size, size * .45, Math.random(), 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(34, 34);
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

  return { roadTexture, asphaltTexture, soilTexture, busLivery, shopSign };
})();
