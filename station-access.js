window.BRO = window.BRO || {};
window.BRO.StationAccess = {
  build(scene, cx, cz) {
    const group = new THREE.Group();
    group.name = "MeherpurRailwayStationAccess";
    const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...extra });
    const add = (geo, material, x, y, z, walkable = false) => {
      const mesh = new THREE.Mesh(geo, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.walkable = walkable;
      mesh.userData.broSolid = false;
      group.add(mesh);
      return mesh;
    };
    const asphalt = mat(0x343b3d), white = mat(0xe8e5dc), red = mat(0xa51f2b);
    add(new THREE.BoxGeometry(108, 0.08, 8), asphalt, cx - 54, 0.045, cz + 17, true);
    [-3.7, 3.7].forEach(dz => add(new THREE.BoxGeometry(108, 0.035, 0.12), white, cx - 54, 0.1, cz + 17 + dz));
    for (let x = cx - 103; x < cx - 7; x += 9) add(new THREE.BoxGeometry(4.2, 0.035, 0.14), white, x, 0.1, cz + 17);
    add(new THREE.BoxGeometry(52, 0.1, 28), mat(0x777a76), cx + 2, 0.055, cz + 28, true);
    for (let i = 0; i < 8; i++) add(new THREE.BoxGeometry(0.12, 0.035, 8), white, cx - 20 + i * 5.4, 0.13, cz + 29);
    add(new THREE.BoxGeometry(45, 0.035, 0.16), mat(0xe7c34a), cx + 2, 0.13, cz + 17);
    // Entrance arch across the access lane.
    [-4.8, 4.8].forEach(dz => add(new THREE.BoxGeometry(0.75, 5.6, 0.75), red, cx - 84, 2.8, cz + 17 + dz));
    add(new THREE.BoxGeometry(1, 0.65, 10.6), mat(0xe7dfca), cx - 84, 5.65, cz + 17);
    const canvas = document.createElement("canvas"); canvas.width = 1200; canvas.height = 280;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#a71927"; ctx.fillRect(0, 0, 1200, 280);
    ctx.fillStyle = "#fff4df"; ctx.textAlign = "center";
    ctx.font = "bold 100px Arial"; ctx.fillText("MEHERPUR RAILWAY STATION", 600, 118);
    ctx.font = "bold 56px Arial"; ctx.fillText("মেহেরপুর রেলওয়ে স্টেশন", 600, 218);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 2.35), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), side: THREE.DoubleSide }));
    face.position.set(cx - 84.56, 5.65, cz + 17); face.rotation.y = -Math.PI / 2; group.add(face);
    // Direction board at the highway-side entrance.
    add(new THREE.CylinderGeometry(0.09, 0.12, 4.4, 10), mat(0x454d4d), cx - 101, 2.2, cz + 25);
    add(new THREE.BoxGeometry(8, 1.65, 0.18), mat(0x14543f), cx - 101, 4, cz + 25);
    const arrowCanvas = document.createElement("canvas"); arrowCanvas.width = 900; arrowCanvas.height = 220;
    const a = arrowCanvas.getContext("2d"); a.fillStyle = "#14543f"; a.fillRect(0, 0, 900, 220);
    a.fillStyle = "#fff"; a.textAlign = "center"; a.font = "bold 76px Arial"; a.fillText("RAILWAY STATION  →", 450, 140);
    const arrow = new THREE.Mesh(new THREE.PlaneGeometry(7.75, 1.48), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(arrowCanvas), side: THREE.DoubleSide }));
    arrow.position.set(cx - 101, 4, cz + 24.89); arrow.rotation.y = Math.PI; group.add(arrow);
    // Warm lights and visible parking forecourt.
    [cx - 12, cx + 16].forEach(x => {
      add(new THREE.CylinderGeometry(0.11, 0.16, 7.2, 10), mat(0x454d4d), x, 3.6, cz + 39);
      const light = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.3, 0.55), new THREE.MeshStandardMaterial({ color: 0xffe6a8, emissive: 0xffc76b, emissiveIntensity: 0.75 }));
      light.position.set(x, 7.1, cz + 39); group.add(light);
    });
    scene.add(group);
    console.info("[StationAccess] Entrance road, parking, gate and direction boards ready.");
  }
};
