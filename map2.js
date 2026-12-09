window.BRO = window.BRO || {};

window.BRO.Map2 = {
  districts64: [
    { name: "ঢাকা", pos: [0, 0, 0] },
    { name: "কুষ্টিয়া (লালন শাহ মাজার ও সেতু)", pos: [0, 0, -90] },
    { name: "খুলনা (সুন্দরবন জঙ্গল)", pos: [-140, 0, -140] },
    { name: "কক্সবাজার (সমুদ্র সৈকত)", pos: [180, 0, -180] },
    { name: "সিলেট (চা বাগান ও টিলা)", pos: [150, 0, 100] },
    { name: "চট্টগ্রাম", pos: [120, 0, -60] },
    { name: "রাজশাহী", pos: [-130, 0, 60] },
    { name: "বরিশাল", pos: [-40, 0, -160] },
    { name: "রংপুর", pos: [-160, 0, 160] },
    { name: "ময়মনসিংহ", pos: [40, 0, 140] }
  ],

  buildWorldExpansion(scene) {
    const tinTex = window.BRO.Textures1.tinRoofTexture();

    [[-38, 35], [-48, 52], [36, -65], [44, 48]].forEach(([hx, hz]) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(7, 3.6, 5.5), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
      wall.position.set(hx, 1.8, hz);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(5.5, 2.2, 4), new THREE.MeshStandardMaterial({ map: tinTex }));
      roof.position.set(hx, 4.7, hz);
      roof.rotation.y = Math.PI / 4;
      scene.add(wall, roof);
    });

    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(320, 260),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.08, metalness: 0.2 })
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(220, 0.05, -210);
    scene.add(sea);

    const beach = new THREE.Mesh(
      new THREE.PlaneGeometry(320, 70),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.9 })
    );
    beach.rotation.x = -Math.PI / 2;
    beach.position.set(220, 0.04, -100);
    scene.add(beach);

    for (let i = 0; i < 45; i++) {
      const fx = -110 - Math.random() * 90;
      const fz = -100 - Math.random() * 90;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 4), new THREE.MeshStandardMaterial({ color: 0x451a03 }));
      trunk.position.set(fx, 2, fz);
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(2.8), new THREE.MeshStandardMaterial({ color: 0x14532d }));
      leaf.position.set(fx, 5.2, fz);
      scene.add(trunk, leaf);
    }

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.2, 0.3),
      new THREE.MeshBasicMaterial({ map: window.BRO.Textures1.milestoneSign("ঢাকা ১০ কি.মি.") })
    );
    sign.position.set(9.5, 1.5, -25);
    scene.add(sign);
  }
};
