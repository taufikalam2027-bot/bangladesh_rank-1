window.BRO = window.BRO || {};

window.BRO.PedestrianNPCs = (() => {
  let scene = null;
  let walkers = [];
  let started = false;

  async function loadWalker(url, name, x, z, direction) {
    try {
      const bytes = await window.BRO.VehicleModels.readModel(url);
      const gltf = await window.BRO.VehicleModels.parseAsset(bytes);
      window.BRO.VehicleModels.releaseModel(url);
      const model = gltf.scene;
      model.name = name + "_GLB";
      model.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      model.scale.multiplyScalar(1.78 / Math.max(size.y, 0.001));
      model.updateMatrixWorld(true);
      const fitted = new THREE.Box3().setFromObject(model);
      const center = fitted.getCenter(new THREE.Vector3());
      model.position.set(-center.x, -fitted.min.y, -center.z);
      model.traverse((node) => {
        if (!node.isMesh) return;
        node.castShadow = false;
        node.receiveShadow = false;
      });

      const root = new THREE.Group();
      root.name = name;
      root.position.set(x, 0, z);
      root.rotation.y = direction > 0 ? 0 : Math.PI;
      root.add(model);
      scene.add(root);

      let mixer = null;
      let walking = false;
      if (gltf.animations && gltf.animations.length) {
        mixer = new THREE.AnimationMixer(model);
        const walkClip = gltf.animations.find((clip) => /walk|run|move/i.test(clip.name));
        if (walkClip) {
          mixer.clipAction(walkClip).reset().play();
          walking = true;
        } else {
          mixer.clipAction(gltf.animations[0]).reset().play();
        }
      }
      const walker = { root, mixer, walking, direction, speed: 1.05, baseX: x };
      walkers.push(walker);
      console.info("[NPC] Loaded user character model:", name, { walking });
      return walker;
    } catch (error) {
      console.error("[NPC] Character GLB could not be loaded:", name, error);
      return null;
    }
  }

  function init(targetScene) {
    if (started || !targetScene) return;
    started = true;
    scene = targetScene;
    const config = window.BRO.CONFIG || {};
    loadWalker(config.rumiKarimModelUrl, "RumiKarimNPC", -15.5, -24, 1);
    loadWalker(config.omarOnFireModelUrl, "OmarOnFireNPC", 15.5, 90, -1);
  }

  function update(deltaSeconds = 1 / 30) {
    const dt = Math.min(Math.max(deltaSeconds, 0), 0.1);
    walkers.forEach((walker) => {
      if (walker.mixer) walker.mixer.update(dt);
      if (!walker.walking) return;
      walker.root.position.z += walker.direction * walker.speed * dt;
      if (walker.root.position.z > 520) walker.root.position.z = -520;
      if (walker.root.position.z < -520) walker.root.position.z = 520;
    });
  }

  return { init, update, get walkers() { return walkers; } };
})();