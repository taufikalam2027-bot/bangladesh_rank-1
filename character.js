window.BRO = window.BRO || {};

window.BRO.Character = {
  create(scene) {
    const root = new THREE.Group();
    const skin = new THREE.MeshStandardMaterial({ color: 0x8d5524, roughness: 0.65 });
    const shirt = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75 });
    const pant = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x111111 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.05, 0.48), shirt);
    torso.position.y = 1.45;
    torso.castShadow = true;

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.2, 12), skin);
    neck.position.y = 2.05;

    const headGroup = new THREE.Group();
    headGroup.position.y = 2.38;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.56, 0.52), skin);
    head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 0.55), hairMat);
    hair.position.y = 0.24;

    const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const eyeL = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.06), eyeWhiteMat);
    eyeL.position.set(-0.11, 0.05, -0.265);
    eyeL.rotation.y = Math.PI;
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.11;

    const pupilL = new THREE.Mesh(new THREE.CircleGeometry(0.025, 10), pupilMat);
    pupilL.position.set(-0.11, 0.05, -0.268);
    pupilL.rotation.y = Math.PI;
    const pupilR = pupilL.clone();
    pupilR.position.x = 0.11;

    const lips = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.045, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c })
    );
    lips.position.set(0, -0.14, -0.26);

    headGroup.add(head, hair, eyeL, eyeR, pupilL, pupilR, lips);

    function makeArm(side) {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.56, 1.88, 0);
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.35, 0.28), shirt);
      sleeve.position.y = -0.15;
      const foreArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.22), skin);
      foreArm.position.y = -0.55;
      armPivot.add(sleeve, foreArm);

      for (let f = 0; f < 5; f++) {
        const finger = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.1, 0.03), skin);
        finger.position.set(-0.07 + f * 0.035, -0.85, 0);
        armPivot.add(finger);
      }
      return armPivot;
    }
    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    const gun = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.16, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.7 })
    );
    gun.position.set(0, -0.85, -0.2);
    gun.visible = false;
    rightArm.add(gun);

    function makeLeg(side) {
      const legPivot = new THREE.Group();
      legPivot.position.set(side * 0.22, 0.92, 0);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.85, 0.34), pant);
      leg.position.y = -0.42;
      leg.castShadow = true;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.48), skin);
      foot.position.set(0, -0.86, -0.06);
      legPivot.add(leg, foot);

      for (let t = 0; t < 5; t++) {
        const toe = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.07), skin);
        toe.position.set(-0.1 + t * 0.05, -0.88, -0.32);
        legPivot.add(toe);
      }
      return legPivot;
    }
    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);

    root.add(torso, neck, headGroup, leftArm, rightArm, leftLeg, rightLeg);
    root.position.set(4, 0, 12);
    scene.add(root);

    let walkTime = 0;
    return {
      mesh: root,
      gun,
      update(dt, moving, hasGun) {
        gun.visible = hasGun;
        const sweep = Math.sin(performance.now() * 0.002) * 0.02;
        pupilL.position.x = -0.11 + sweep;
        pupilR.position.x = 0.11 + sweep;

        if (moving) {
          walkTime += dt * 10;
          leftLeg.rotation.x = Math.sin(walkTime) * 0.6;
          rightLeg.rotation.x = -Math.sin(walkTime) * 0.6;
          leftArm.rotation.x = -Math.sin(walkTime) * 0.5;
          rightArm.rotation.x = hasGun ? Math.PI / 2.2 : Math.sin(walkTime) * 0.5;
        } else {
          leftLeg.rotation.x *= 0.85;
          rightLeg.rotation.x *= 0.85;
          leftArm.rotation.x *= 0.85;
          rightArm.rotation.x = hasGun ? Math.PI / 2.2 : rightArm.rotation.x * 0.85;
        }
      }
    };
  }
};
