window.BRO = window.BRO || {};

(() => {
  const config = window.BRO.CONFIG || {};
  const MODEL_URLS = [...new Set([
    config.indianManModelUrl,
    config.walkingCharacterModelUrl,
    "https://threejs.org/examples/models/gltf/Xbot.glb"
  ].filter(Boolean))];

  let sharedLoad = null;
  let cachedGltf = null;

  function loadModelAt(index) {
    if (index >= MODEL_URLS.length) {
      return Promise.reject(new Error("No player character model URL could be loaded."));
    }
    return new Promise((resolve, reject) => {
      if (!window.THREE || !THREE.GLTFLoader) {
        reject(new Error("GLTFLoader is not available."));
        return;
      }
      const loader = new THREE.GLTFLoader();
      loader.setCrossOrigin("anonymous");
      loader.load(
        MODEL_URLS[index],
        (gltf) => {
          cachedGltf = gltf;
          console.info("[Player] Character model loaded:", MODEL_URLS[index]);
          resolve(gltf);
        },
        undefined,
        (error) => {
          console.warn("[Player] Character model URL failed; trying fallback:", MODEL_URLS[index], error);
          loadModelAt(index + 1).then(resolve).catch(reject);
        }
      );
    });
  }

  function preload() {
    if (cachedGltf) return Promise.resolve(cachedGltf);
    if (!sharedLoad) sharedLoad = loadModelAt(0);
    return sharedLoad;
  }

  window.BRO.characterReady = preload().catch((error) => {
    console.error("[Player] All character model URLs failed; using the built-in fallback.", error);
    return null;
  });

  window.BRO.Character = {
    create(scene) {
      const root = new THREE.Group();
      root.name = "PlayerCharacter";
      root.position.set(4, 0, 12);
      scene.add(root);

      const fallback = new THREE.Group();
      fallback.name = "PlayerFallback";
      const skin = new THREE.MeshStandardMaterial({ color: 0x8d5524, roughness: 0.72 });
      const shirt = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.82 });
      const pants = new THREE.MeshStandardMaterial({ color: 0x26364a, roughness: 0.9 });
      const dark = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.9 });
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.95, 0.4), shirt);
      torso.position.y = 1.35;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), skin);
      head.position.y = 2.05;
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.255, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.48), dark);
      hair.position.y = 2.12;
      const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.78, 0.28), pants);
      leftLeg.position.set(-0.19, 0.48, 0);
      const rightLeg = leftLeg.clone();
      rightLeg.position.x = 0.19;
      const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.78, 0.22), shirt);
      leftArm.position.set(-0.48, 1.35, 0);
      const rightArm = leftArm.clone();
      rightArm.position.x = 0.48;
      fallback.add(torso, head, hair, leftLeg, rightLeg, leftArm, rightArm);
      fallback.traverse((obj) => {
        if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = true; }
      });
      root.add(fallback);

      let mixer = null;
      let imported = null;
      let walkAction = null;
      let idleAction = null;
      let staticMotionTime = 0;
      let isStaticModel = false;

      function installModel(gltf) {
        if (!gltf || !gltf.scene || imported) return;
        const model = gltf.scene;
        model.name = "IndianManPlayerModel";
        model.traverse((obj) => {
          if (!obj.isMesh) return;
          obj.castShadow = true;
          obj.receiveShadow = true;
          obj.frustumCulled = true;
          if (obj.material) {
            const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
            materials.forEach((material) => {
              material.metalness = Math.min(material.metalness || 0, 0.18);
              material.needsUpdate = true;
            });
          }
        });

        model.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        model.scale.setScalar(1.78 / Math.max(size.y, 0.001));
        model.updateMatrixWorld(true);
        const normalizedBounds = new THREE.Box3().setFromObject(model);
        const center = new THREE.Vector3();
        normalizedBounds.getCenter(center);
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= normalizedBounds.min.y;

        root.remove(fallback);
        root.add(model);
        imported = model;
        isStaticModel = !Array.isArray(gltf.animations) || gltf.animations.length === 0;

        if (!isStaticModel) {
          mixer = new THREE.AnimationMixer(model);
          const clips = gltf.animations;
          const walkClip = clips.find((clip) => /walk/i.test(clip.name)) ||
            clips.find((clip) => /run|move/i.test(clip.name)) || clips[0];
          const idleClip = clips.find((clip) => /idle|stand|wait/i.test(clip.name));
          if (walkClip) {
            walkAction = mixer.clipAction(walkClip);
            walkAction.setEffectiveWeight(0);
            walkAction.setLoop(THREE.LoopRepeat, Infinity);
            walkAction.play();
          }
          if (idleClip && idleClip !== walkClip) {
            idleAction = mixer.clipAction(idleClip);
            idleAction.setEffectiveWeight(1);
            idleAction.setLoop(THREE.LoopRepeat, Infinity);
            idleAction.play();
          }
        } else {
          console.info("[Player] Indian-man GLB has no clips; applying subtle movement motion.");
        }
        console.info("[Player] Indian Man is now the active player character.");
      }

      window.BRO.characterReady.then(installModel).catch((error) => {
        console.error("[Player] Keeping built-in player fallback:", error);
      });

      return {
        mesh: root,
        update(dt, moving) {
          if (mixer) {
            if (walkAction) walkAction.setEffectiveWeight(moving ? 1 : 0);
            if (idleAction) idleAction.setEffectiveWeight(moving ? 0 : 1);
            mixer.update(dt);
          } else if (isStaticModel && imported) {
            staticMotionTime += dt * (moving ? 9 : 1.5);
            imported.position.y = moving ? Math.abs(Math.sin(staticMotionTime)) * 0.045 : 0;
            imported.rotation.z = moving ? Math.sin(staticMotionTime) * 0.018 : 0;
          } else if (!imported) {
            staticMotionTime += dt * 9;
            fallback.children[3].rotation.x = moving ? Math.sin(staticMotionTime) * 0.55 : fallback.children[3].rotation.x * 0.82;
            fallback.children[4].rotation.x = moving ? -Math.sin(staticMotionTime) * 0.55 : fallback.children[4].rotation.x * 0.82;
            fallback.children[5].rotation.x = moving ? -Math.sin(staticMotionTime) * 0.35 : fallback.children[5].rotation.x * 0.82;
            fallback.children[6].rotation.x = moving ? Math.sin(staticMotionTime) * 0.35 : fallback.children[6].rotation.x * 0.82;
          }
        }
      };
    }
  };
})();
