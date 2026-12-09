window.BRO = window.BRO || {};

window.BRO.Map3 = {
  zones: [
    { name: "ঢাকা • মতিঝিল ও মেট্রোরেল", x: 0, z: 0 },
    { name: "পদ্মা সেতু (মাওয়া - জাজিরা)", x: 0, z: -90 },
    { name: "কুষ্টিয়া • লালন শাহ মাজার", x: -75, z: -95 },
    { name: "চট্টগ্রাম • সমুদ্র বন্দর", x: 120, z: -60 },
    { name: "সিলেট • চা বাগান ও পাহাড়", x: 150, z: 100 },
    { name: "খুলনা • সুন্দরবন", x: -140, z: -140 }
  ],

  buildPadmaBridgeAndZones(scene) {
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.3 });
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });

    for (let z = -114; z <= -66; z += 12) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 10, 12), pillarMat);
      pillar.position.set(0, -4, z);
      scene.add(pillar);

      [-8.5, 8.5].forEach((sideX) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6.5, 0.5), steelMat);
        post.position.set(sideX, 4.8, z);
        scene.add(post);

        const diag = new THREE.Mesh(new THREE.BoxGeometry(0.4, 8.5, 0.4), steelMat);
        diag.position.set(sideX, 4.8, z + 6);
        diag.rotation.x = Math.PI / 4;
        scene.add(diag);
      });

      const topBeam = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.5, 0.5), steelMat);
      topBeam.position.set(0, 8.0, z);
      scene.add(topBeam);

      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.25), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      lamp.position.set(0, 7.6, z);
      scene.add(lamp);
    }

    for (let i = 0; i < 6; i++) {
      const hill = new THREE.Mesh(
        new THREE.ConeGeometry(18 + i * 2, 12, 16),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.9 })
      );
      hill.position.set(145 + (i % 3) * 26, 5, 90 + Math.floor(i / 3) * 28);
      scene.add(hill);
    }

    const craneMat = new THREE.MeshStandardMaterial({ color: 0xdc2626 });
    [115, 132].forEach((cx) => {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(1.5, 18, 1.5), craneMat);
      tower.position.set(cx, 9, -62);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(14, 1.2, 1.2), craneMat);
      arm.position.set(cx + 5, 17.5, -62);
      scene.add(tower, arm);
    });
  },

  updateZoneLabel(pos) {
    let nearest = this.zones[0];
    let minD = Infinity;
    this.zones.forEach((z) => {
      const d = Math.hypot(pos.x - z.x, pos.z - z.z);
      if (d < minD) { minD = d; nearest = z; }
    });
    if (window.BRO.Map1) window.BRO.Map1.setDistrictLabel(nearest.name);
  }
};
