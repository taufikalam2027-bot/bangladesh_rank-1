window.BRO = window.BRO || {};

(() => {
  const config = window.BRO.CONFIG || {};

  function loadGLTF(url) {
    return new Promise((resolve, reject) => {
      if (!url) return reject(new Error("Character model URL is empty."));
      if (!window.THREE || !THREE.GLTFLoader) return reject(new Error("GLTFLoader is not available."));
      const loader = new THREE.GLTFLoader();
      loader.setCrossOrigin("anonymous");
      loader.load(url, resolve, undefined, reject);
    });
  }

  function prepareModel(model, name) {
    model.name = name;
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
    return model;
  }

  function createFallback() {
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
    return fallback;
  }

  window.BRO.Character = {
    create(scene) {
      const root = new THREE.Group();
      root.name = "PlayerCharacter";
      root.position.set(4, 0, 12);
      scene.add(root);

      const fallback = createFallback();
      root.add(fallback);

      let idleModel = null;
      let walkModel = null;
      let mixer = null;
      let walkAction = null;
      let runAction = null;
      let idleAction = null;
      let activeAction = null;
      let walkAnimationAvailable = false;
      let wasMoving = false;
      let fallbackMotionTime = 0;

      async function installIndianMan() {
        const basePromise = loadGLTF(config.indianManModelUrl)
          .then((gltf) => ({ gltf, error: null }))
          .catch((error) => ({ gltf: null, error }));
        const walkPromise = loadGLTF(config.indianManWalkModelUrl)
          .then((gltf) => ({ gltf, error: null }))
          .catch((error) => ({ gltf: null, error }));

        const [baseResult, walkResult] = await Promise.all([basePromise, walkPromise]);

        if (baseResult.gltf && baseResult.gltf.scene) {
          idleModel = prepareModel(baseResult.gltf.scene, "IndianManStandingModel");
          idleModel.visible = true;
          root.add(idleModel);
        }

        if (walkResult.gltf && walkResult.gltf.scene) {
          const walkGltf = walkResult.gltf;
          walkModel = prepareModel(walkGltf.scene, "IndianManWalkingModel");
          walkModel.visible = false;
          root.add(walkModel);

          const clips = Array.isArray(walkGltf.animations) ? walkGltf.animations : [];
          if (clips.length) {
            mixer = new THREE.AnimationMixer(walkModel);
            const walkClip = clips.find((clip) => /walk/i.test(clip.name)) ||
              clips.find((clip) => /run|move/i.test(clip.name)) || clips[0];
            const runClip = clips.find((clip) => /run|sprint/i.test(clip.name));
            const idleClip = clips.find((clip) => /idle|stand|wait/i.test(clip.name));

            if (walkClip) {
              walkAction = mixer.clipAction(walkClip);
              walkAction.setLoop(THREE.LoopRepeat, Infinity);
              walkAction.play();
              walkAction.setEffectiveWeight(0);
              walkAnimationAvailable = true;
            }
            if (runClip && runClip !== walkClip) {
              runAction = mixer.clipAction(runClip);
              runAction.setLoop(THREE.LoopRepeat, Infinity);
              runAction.play();
              runAction.setEffectiveWeight(0);
            }
            if (idleClip && idleClip !== walkClip && idleClip !== runClip) {
              idleAction = mixer.clipAction(idleClip);
              idleAction.setLoop(THREE.LoopRepeat, Infinity);
              idleAction.play();
              idleAction.setEffectiveWeight(0);
            }
            console.info("[Player] Tripo character animation clips:", clips.map((clip) => clip.name));
          } else {
            console.warn("[Player] Walking GLB loaded but contains no animation clips.");
          }
        }

        if (walkAnimationAvailable && walkModel) {
          console.info("[Player] Indian Man walk animation is ready.");
        } else if (idleModel) {
          console.warn("[Player] Indian Man standing model is ready; walk animation was not found.");
        }

        if (idleModel || walkModel) {
          root.remove(fallback);
          fallback.traverse((obj) => {
            if (obj.isMesh) {
              obj.geometry.dispose();
              if (Array.isArray(obj.material)) obj.material.forEach((mat) => mat.dispose());
              else obj.material.dispose();
            }
          });
        } else {
          console.error("[Player] Both Indian Man GLB files failed to load.", {
            standing: baseResult.error,
            walking: walkResult.error
          });
        }
      }

      installIndianMan().catch((error) => {
        console.error("[Player] Could not install Indian Man model:", error);
      });

      return {
        mesh: root,
        update(dt, moving, running = false) {
          const wantsWalk = Boolean(moving && walkAnimationAvailable && walkAction);
          const wantsRun = Boolean(wantsWalk && running && runAction);
          const nextAction = wantsWalk ? (wantsRun ? runAction : walkAction) : idleAction;

          if (mixer) {
            if (nextAction !== activeAction) {
              if (activeAction) activeAction.fadeOut(0.16);
              if (nextAction) {
                nextAction.reset();
                nextAction.fadeIn(0.16).play();
              }
              activeAction = nextAction;
            }
            mixer.update(dt);
          }

          if (walkAnimationAvailable && walkModel) {
            if (wantsWalk) {
              walkModel.visible = true;
              if (idleModel) idleModel.visible = false;
            } else if (idleAction && mixer) {
              walkModel.visible = true;
              if (idleModel) idleModel.visible = false;
            } else {
              walkModel.visible = !idleModel;
              if (idleModel) idleModel.visible = true;
            }
          }

          if (!idleModel && !walkModel) {
            fallbackMotionTime += dt * 9;
            fallback.children[3].rotation.x = moving ? Math.sin(fallbackMotionTime) * 0.55 : fallback.children[3].rotation.x * 0.82;
            fallback.children[4].rotation.x = moving ? -Math.sin(fallbackMotionTime) * 0.55 : fallback.children[4].rotation.x * 0.82;
            fallback.children[5].rotation.x = moving ? -Math.sin(fallbackMotionTime) * 0.35 : fallback.children[5].rotation.x * 0.82;
            fallback.children[6].rotation.x = moving ? Math.sin(fallbackMotionTime) * 0.35 : fallback.children[6].rotation.x * 0.82;
          }
          wasMoving = wantsWalk;
        }
      };
    }
  };
})();
