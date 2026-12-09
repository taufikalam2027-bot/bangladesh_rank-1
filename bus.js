window.BRO = window.BRO || {};

window.BRO.Bus = {
  create(scene, x, z, liveryType = "hanif") {
    const group = new THREE.Group();
    const liveryTex = window.BRO.Textures.busLivery(liveryType);
    const bodyMat = new THREE.MeshStandardMaterial({ map: liveryTex, roughness: 0.4 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.45 });

    const floor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 11), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    floor.position.y = 0.7;
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.4, 11), bodyMat);
    sideL.position.set(-1.55, 2.0, 0);
    const sideR = sideL.clone();
    sideR.position.x = 1.55;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.2, 11), bodyMat);
    roof.position.y = 3.3;
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.5, 0.2), bodyMat);
    back.position.set(0, 2.0, 5.4);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.5, 0.1), glassMat);
    windshield.position.set(0, 2.4, -5.45);

    const seatMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8 });
    for (let s = -3.2; s <= 4.2; s += 1.4) {
      const seatL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.6), seatMat);
      seatL.position.set(-0.9, 1.2, s);
      const seatR = seatL.clone();
      seatR.position.x = 0.9;
      group.add(seatL, seatR);
    }

    const driver = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.1, 0.45), new THREE.MeshStandardMaterial({ color: 0x8d5524 }));
    driver.position.set(-0.9, 1.5, -4.3);
    const steering = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 20), new THREE.MeshStandardMaterial({ color: 0x111111 }));
    steering.position.set(-0.9, 1.65, -4.85);
    steering.rotation.x = Math.PI / 3;

    const wheels = [];
    const wheelGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.4, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    [[-1.6, -3.5], [1.6, -3.5], [-1.6, 3.5], [1.6, 3.5]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(wx, 0.55, wz);
      wheels.push(w);
      group.add(w);
    });

    const headLightL = new THREE.SpotLight(0xfef9c3, 2, 45, Math.PI / 6, 0.4);
    headLightL.position.set(-1.1, 1.2, -5.5);
    headLightL.target.position.set(-1.1, 0.5, -20);
    group.add(headLightL, headLightL.target);

    group.add(floor, sideL, sideR, roof, back, windshield, driver, steering);
    group.position.set(x, 0, z);
    scene.add(group);

    return {
      mesh: group,
      steering,
      wheels,
      headLightL,
      lightsOn: true,
      toggleLights() {
        this.lightsOn = !this.lightsOn;
        this.headLightL.intensity = this.lightsOn ? 2 : 0;
      },
      playHorn() {
        if (window.BRO.CONFIG.busHornUrl) {
          new Audio(window.BRO.CONFIG.busHornUrl).play().catch(() => {});
          return;
        }
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        [330, 415].forEach((f) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.value = f;
          g.gain.setValueAtTime(0.12, ctx.currentTime);
          g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.45);
        });
      }
    };
  }
};
