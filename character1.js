window.BRO = window.BRO || {};

window.BRO.Character1 = {
  enhance(playerObj) {
    const root = playerObj.mesh;
    const watch = new THREE.Mesh(
      new THREE.TorusGeometry(0.13, 0.03, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8 })
    );
    watch.position.set(-0.56, 1.28, 0);
    watch.rotation.x = Math.PI / 2;

    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.035, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0x15803d })
    );
    collar.position.set(0, 1.98, 0);
    collar.rotation.x = Math.PI / 2;

    const nailMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
    for (let i = 0; i < 5; i++) {
      const nail = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.025, 0.015), nailMat);
      nail.position.set(-0.63 + i * 0.035, 1.0, -0.02);
      root.add(nail);
    }

    root.add(watch, collar);

    playerObj.punch = function () {
      root.position.y += 0.08;
      setTimeout(() => (root.position.y = Math.max(0, root.position.y - 0.08)), 120);
    };
  }
};
