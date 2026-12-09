window.BRO = window.BRO || {};

window.BRO.Graphics = {
  sun: null,
  hemi: null,
  init(scene, renderer) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.FogExp2(0x87ceeb, 0.0045);

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x3f6212, 0.7);
    scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfffbeb, 1.15);
    this.sun.position.set(60, 100, 40);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 10;
    this.sun.shadow.camera.far = 300;
    const d = 120;
    this.sun.shadow.camera.left = -d;
    this.sun.shadow.camera.right = d;
    this.sun.shadow.camera.top = d;
    this.sun.shadow.camera.bottom = -d;
    scene.add(this.sun);
  },
  setNight(scene, isNight) {
    const col = isNight ? 0x0b1120 : 0x87ceeb;
    scene.background = new THREE.Color(col);
    scene.fog.color.setHex(col);
    this.hemi.intensity = isNight ? 0.22 : 0.7;
    this.sun.intensity = isNight ? 0.15 : 1.15;
  }
};
