window.BRO = window.BRO || {};

(() => {
  const MODEL_URL = (window.BRO.CONFIG && window.BRO.CONFIG.walkingCharacterModelUrl) || "https://threejs.org/examples/models/gltf/Xbot.glb";
  let sharedLoad = null;
  let cachedGltf = null;
  let loadError = null;

  // Start downloading during the intro/loading screen, not after gameplay begins.
  function preload() {
    if (cachedGltf) return Promise.resolve(cachedGltf);
    if (sharedLoad) return sharedLoad;
    sharedLoad = new Promise((resolve, reject) => {
      if (!window.THREE || !THREE.GLTFLoader) {
        reject(new Error("GLTFLoader is not available"));
        return;
      }
      const loader = new THREE.GLTFLoader();
      loader.setCrossOrigin("anonymous");
      loader.load(
        MODEL_URL,
        (gltf) => {
          cachedGltf = gltf;
          resolve(gltf);
        },
        undefined,
        (error) => {
          loadError = error;
          sharedLoad = null;
          reject(error);
        }
      );
    });
    return sharedLoad;
  }

  window.BRO.characterReady = preload().catch((error) => {
    console.error("[Player] Indian Man model preload failed:", error);
    return null;
  });

  window.BRO.Character = {
    create(scene) {
      const root = new THREE.Group();
      root.name = "PlayerCharacter";
      root.position.set(4, 0, 12);
      scene.add(root);

      // Lightweight fallback keeps the player visible if the remote asset fails.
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
      fallback.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      root.add(fallback);

      let mixer = null;
      let imported = null;
      let walkAction = null;
      let idleAction = null;
      let walkTime = 0;

      function installModel(gltf) {
        if (!gltf || imported) return;
        if (!gltf.animations || !gltf.animations.length) {
          console.warn("[Player] Character asset has no animation clips; keeping the articulated fallback.");
          return;
        }
        const model = gltf.scene;
        model.name = "AnimatedPlayerCharacter";
        model.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            if (obj.material) {
              const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
              materials.forEach(material => {
                material.metalness = Math.min(material.metalness || 0, 0.18);
                material.needsUpdate = true;
              });
            }
          }
        });

        // Normalize to a human-sized height while preserving the source model proportions.
        const bounds = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        bounds.getSize(size);
        const height = Math.max(size.y, 0.001);
        model.scale.setScalar(1.78 / height);
        const normalizedBounds = new THREE.Box3().setFromObject(model);
        const center = new THREE.Vector3();
        normalizedBounds.getCenter(center);
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= normalizedBounds.min.y;

        // The rigged character replaces the fallback only after a usable animation is confirmed.
        root.remove(fallback);
        root.add(model);
        imported = model;

        if (gltf.animations && gltf.animations.length) {
          mixer = new THREE.AnimationMixer(model);
          const clips = gltf.animations;
          const walkClip = clips.find(c => /walk/i.test(c.name)) || clips.find(c => /run|move/i.test(c.name)) || clips[0];
          const idleClip = clips.find(c => /idle|stand|wait/i.test(c.name));
          if (walkClip) {
            walkAction = mixer.clipAction(walkClip);
            walkAction.enabled = true;
            walkAction.setEffectiveWeight(0);
            walkAction.setLoop(THREE.LoopRepeat, Infinity);
            walkAction.timeScale = 1.0;
            walkAction.play();
          }
          if (idleClip && idleClip !== walkClip) {
            idleAction = mixer.clipAction(idleClip);
            idleAction.enabled = true;
            idleAction.setEffectiveWeight(1);
            idleAction.setLoop(THREE.LoopRepeat, Infinity);
            idleAction.play();
          }
        }
        console.info("[Player] Indian Man GLB is ready.");
      }

      // Reuse the preload promise: no second network request and no late start-up fetch.
      window.BRO.characterReady.then(installModel).catch((error) => {
        console.error("[Player] Keeping fallback character:", error || loadError);
      });

      return {
        mesh: root,
        update(dt, moving) {
          if (mixer) {
            if (walkAction) walkAction.setEffectiveWeight(moving ? 1 : 0);
            if (idleAction) idleAction.setEffectiveWeight(moving ? 0 : 1);
            mixer.update(dt);
          } else {
            walkTime += dt * 9;
            fallback.children[3].rotation.x = moving ? Math.sin(walkTime) * 0.55 : fallback.children[3].rotation.x * 0.82;
            fallback.children[4].rotation.x = moving ? -Math.sin(walkTime) * 0.55 : fallback.children[4].rotation.x * 0.82;
            fallback.children[5].rotation.x = moving ? -Math.sin(walkTime) * 0.35 : fallback.children[5].rotation.x * 0.82;
            fallback.children[6].rotation.x = moving ? Math.sin(walkTime) * 0.35 : fallback.children[6].rotation.x * 0.82;
          }
        }
      };
    }
  };
})();
