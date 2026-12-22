window.BRO = window.BRO || {};

window.BRO.Graphics1 = {
  rainSystem: null,
  isRaining: false,

  initRain(scene) {
    const count = 1100;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
      pos[i] = (Math.random() - 0.5) * 160;
      pos[i + 1] = Math.random() * 50;
      pos[i + 2] = (Math.random() - 0.5) * 160;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.22, transparent: true, opacity: 0.62 });
    this.rainSystem = new THREE.Points(geo, mat);
    this.rainSystem.visible = false;
    scene.add(this.rainSystem);
  },

  toggleRain() {
    if (!this.rainSystem) return;
    this.isRaining = !this.isRaining;
    this.rainSystem.visible = this.isRaining;
  },

  updateRain(centerPos) {
    if (!this.isRaining || !this.rainSystem) return;
    this.rainSystem.position.set(centerPos.x, 0, centerPos.z);
    const pos = this.rainSystem.geometry.attributes.position.array;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] -= 0.9;
      if (pos[i] < 0) pos[i] = 45;
    }
    this.rainSystem.geometry.attributes.position.needsUpdate = true;
  },

  setSunset(scene) {
    scene.background = new THREE.Color(0xfb923c);
    scene.fog.color.setHex(0xfb923c);
    if (window.BRO.Graphics.sun) window.BRO.Graphics.sun.intensity = 0.8;
  }
};
