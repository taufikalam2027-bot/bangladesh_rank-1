window.BRO = window.BRO || {};

window.BRO.Graphics = {
  sun: null,
  hemi: null,
  init(scene, renderer) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.FogExp2(0x9db8c1, 0.0032);

    this.hemi = new THREE.HemisphereLight(0xdcecff, 0x596247, 0.82);
    scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff1d6, 1.25);
    this.sun.position.set(-75, 115, -35);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(3072, 3072);
    this.sun.shadow.bias = -0.00012;
    this.sun.shadow.normalBias = 0.025;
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
    this.hemi.intensity = isNight ? 0.28 : 0.82;
    this.sun.intensity = isNight ? 0.12 : 1.25;
  }
};
