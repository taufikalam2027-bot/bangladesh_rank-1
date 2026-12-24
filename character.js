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

  window.BRO.Character = {
    create(scene) {
      const root = new THREE.Group();
      root.name = "PlayerCharacter";
      root.position.set(4, 0, 12);
      scene.add(root);

      let idleModel = null;
      let walkModel = null;
      let mixer = null;
      let walkAction = null;
      let runAction = null;
      let idleAction = null;
      let activeAction = null;
      let walkAnimationAvailable = false;
      let proceduralBones = [];
      let proceduralPhase = 0;
      let proceduralWalkAvailable = false;

      function prepareProceduralWalk(model) {
        const bones = [];
        model.traverse((object) => {
          if (object.isSkinnedMesh && object.skeleton && object.skeleton.bones) {
            bones.push(...object.skeleton.bones);
          }
        });
        const unique = [...new Set(bones)];
        const find = (side, part) => unique.find((bone) => {
          const name = (bone.name || "").toLowerCase().replace(/mixamorig|[_ .-]/g, "");
          const hasSide = side === "left"
            ? /left|^l(?=[a-z])/.test(name)
            : /right|^r(?=[a-z])/.test(name);
          if (!hasSide) return false;
          if (part === "upperLeg") return /upleg|upperleg|thigh/.test(name);
          if (part === "lowerLeg") return /lowerleg|calf|shin/.test(name) || (/leg/.test(name) && !/upleg|upperleg|thigh|foot|toe/.test(name));
          if (part === "upperArm") return /upperarm/.test(name) || (/arm/.test(name) && !/forearm|hand/.test(name));
          if (part === "lowerArm") return /forearm/.test(name);
          if (part === "foot") return /foot/.test(name);
          return false;
        });
        const add = (bone, key, amplitude, axis = "x") => {
          if (bone && !proceduralBones.some((entry) => entry.bone === bone)) {
            proceduralBones.push({
              bone, key, amplitude, axis,
              baseX: bone.rotation.x,
              baseZ: bone.rotation.z
            });
          }
        };
        // This GLB's leg rig swings sideways when driven around local X.
        // Use local Z for leg/knee/foot swing so the feet move forward and backward.
        add(find("left", "upperLeg"), "leftLeg", 0.58, "z");
        add(find("right", "upperLeg"), "rightLeg", 0.58, "z");
        add(find("left", "lowerLeg"), "leftKnee", 0.42, "z");
        add(find("right", "lowerLeg"), "rightKnee", 0.42, "z");
        add(find("left", "upperArm"), "leftArm", 0.34, "x");
        add(find("right", "upperArm"), "rightArm", 0.34, "x");
        add(find("left", "lowerArm"), "leftElbow", 0.16, "x");
        add(find("right", "lowerArm"), "rightElbow", 0.16, "x");
        add(find("left", "foot"), "leftFoot", 0.12, "z");
        add(find("right", "foot"), "rightFoot", 0.12, "z");
        const hasBothUpperLegs =
          proceduralBones.some((entry) => entry.key === "leftLeg") &&
          proceduralBones.some((entry) => entry.key === "rightLeg");
        return hasBothUpperLegs;
      }

      function updateProceduralWalk(dt, moving, running) {
        const speed = running ? 11.5 : 8.2;
        if (moving) proceduralPhase += dt * speed;
        const fade = moving ? 1 : Math.max(0, 1 - dt * 7);
        proceduralBones.forEach((entry) => {
          const left = entry.key.startsWith("left");
          const phase = proceduralPhase + (left ? 0 : Math.PI);
          let swing = Math.sin(phase) * entry.amplitude;
          if (entry.key.endsWith("Knee")) swing = Math.max(0, Math.sin(phase + 0.45)) * entry.amplitude;
          if (entry.key.endsWith("Elbow")) swing = -Math.sin(phase) * entry.amplitude;
          if (entry.key.endsWith("Foot")) swing = -Math.sin(phase + 0.5) * entry.amplitude;
          if (entry.axis === "z") {
            entry.bone.rotation.z = entry.baseZ + swing * fade;
            entry.bone.rotation.x = entry.baseX;
          } else {
            entry.bone.rotation.x = entry.baseX + swing * fade;
            entry.bone.rotation.z = entry.baseZ;
          }
        });
        if (!moving && fade < 0.05) {
          proceduralBones.forEach((entry) => {
            entry.bone.rotation.x = entry.baseX;
            entry.bone.rotation.z = entry.baseZ;
          });
        }
      }

      async function installZanZamin() {
        // Show the standing player as soon as its file is ready.
        // Do not wait for the separate walking GLB before adding the player to the world.
        const baseResult = await loadGLTF(config.zanZaminModelUrl)
          .then((gltf) => ({ gltf, error: null }))
          .catch((error) => ({ gltf: null, error }));

        if (baseResult.gltf && baseResult.gltf.scene) {
          idleModel = prepareModel(baseResult.gltf.scene, "ZanZaminStandingModel");
          idleModel.visible = true;
          root.add(idleModel);
          console.info("[Player] Standing character model is visible.");
        }

        // Load the animated walking model afterward; the standing player stays visible meanwhile.
        const walkResult = await loadGLTF(config.zanZaminWalkModelUrl)
          .then((gltf) => ({ gltf, error: null }))
          .catch((error) => ({ gltf: null, error }));

        if (walkResult.gltf && walkResult.gltf.scene) {
          const walkGltf = walkResult.gltf;
          walkModel = prepareModel(walkGltf.scene, "ZanZaminWalkingModel");
          walkModel.visible = false;
          root.add(walkModel);

          const clips = Array.isArray(walkGltf.animations) ? walkGltf.animations : [];
          proceduralWalkAvailable = prepareProceduralWalk(walkModel);

          // Prefer the corrected rig-driven stride whenever the required leg bones exist.
          // Use the GLB's embedded clip only as a fallback for rigs we cannot identify.
          if (proceduralWalkAvailable) {
            console.info("[Player] ZAN ZAMIN procedural stride enabled; leg motion uses local Z.");
          } else if (clips.length) {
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
            console.info("[Player] Walking GLB animation clips (fallback):", clips.map((clip) => clip.name));
          } else {
            console.warn("[Player] Walking GLB has no recognizable leg rig or animation clips.");
          }
        }

        if ((walkAnimationAvailable || proceduralWalkAvailable) && walkModel) {
          console.info("[Player] ZAN ZAMIN walk animation is ready.", {
            clipAnimation: walkAnimationAvailable,
            riggedProceduralAnimation: proceduralWalkAvailable
          });
        } else if (idleModel) {
          console.warn("[Player] ZAN ZAMIN standing model is ready; walk animation was not found.");
        }

        if (!idleModel && !walkModel) {
          console.error("[Player] Both configured ZAN ZAMIN GLB files failed to load.", {
            standing: baseResult.error,
            walking: walkResult.error
          });
        }
      }

      window.BRO.characterReady = installZanZamin().catch((error) => {
        console.error("[Player] Could not install ZAN ZAMIN model:", error);
        return false;
      });

      return {
        mesh: root,
        update(dt, moving, running = false) {
          const wantsWalk = Boolean(moving && walkModel && (walkAnimationAvailable || proceduralWalkAvailable));
          const wantsRun = Boolean(wantsWalk && running && runAction);
          const nextAction = wantsWalk ? (wantsRun ? runAction : walkAction) : idleAction;

          if (proceduralWalkAvailable && !walkAnimationAvailable) {
            updateProceduralWalk(dt, wantsWalk, running);
          }

          if (mixer && walkAnimationAvailable) {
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

          if ((walkAnimationAvailable || proceduralWalkAvailable) && walkModel) {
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


        }
      };
    }
  };
})();
