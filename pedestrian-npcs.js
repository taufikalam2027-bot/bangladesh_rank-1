window.BRO = window.BRO || {};

window.BRO.PedestrianNPCs = (() => {
  let scene = null;
  let started = false;
  const walkers = [];
  const pending = new Set();
  const prototypePromises = new Map();
  const prototypeCache = new Map();
  const WALKER_BOUNDS = 34;

  const sites = [
    { name: "ZanZamin_RoadsideNPC", x: -11.2, z: -25, direction: 1, modelKey: "zanZaminModelUrl" },
    { name: "RumiKarim_RoadsideNPC", x: 11.2, z: 42, direction: -1, modelKey: "rumiKarimModelUrl" },
    { name: "OmarOnFire_RoadsideNPC", x: -11.2, z: 112, direction: 1, modelKey: "omarOnFireModelUrl" },
    { name: "RoadsideWalker_04", x: 11.2, z: 188, direction: -1 },
    { name: "RoadsideWalker_05", x: -11.2, z: 278, direction: 1 },
    { name: "RoadsideWalker_06", x: 11.2, z: 365, direction: -1 },
    { name: "RoadsideWalker_07", x: -11.2, z: 455, direction: 1 },
    { name: "RoadsideWalker_08", x: 11.2, z: -160, direction: -1 },
    { name: "RoadsideWalker_09", x: -11.2, z: -330, direction: 1 },
    { name: "RoadsideWalker_10", x: 11.2, z: 525, direction: -1 }
  ];

  function cloneModel(model) {
    return THREE.SkeletonUtils ? THREE.SkeletonUtils.clone(model) : model.clone(true);
  }

  async function loadPrototype(url) {
    if (!url) throw new Error("Pedestrian model URL is not configured.");
    if (prototypeCache.has(url)) return prototypeCache.get(url);
    if (prototypePromises.has(url)) return prototypePromises.get(url);

    const promise = (async () => {
      const bytes = await window.BRO.VehicleModels.readModel(url);
      const gltf = await window.BRO.VehicleModels.parseAsset(bytes);
      window.BRO.VehicleModels.releaseModel(url);
      if (!gltf || !gltf.scene) throw new Error("Pedestrian GLB has no scene.");

      const model = gltf.scene;
      model.name = "PedestrianPrototype";
      model.updateMatrixWorld(true);
      let bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      model.scale.multiplyScalar(1.78 / Math.max(size.y, 0.001));
      model.updateMatrixWorld(true);
      bounds = new THREE.Box3().setFromObject(model);
      const center = bounds.getCenter(new THREE.Vector3());
      model.position.x -= center.x;
      model.position.y -= bounds.min.y;
      model.position.z -= center.z;
      model.traverse((object) => {
        if (!object.isMesh) return;
        object.castShadow = false;
        object.receiveShadow = false;
        object.frustumCulled = true;
      });

      const prototype = { model, animations: Array.isArray(gltf.animations) ? gltf.animations : [] };
      prototypeCache.set(url, prototype);
      return prototype;
    })().catch((error) => {
      prototypePromises.delete(url);
      throw error;
    });
    prototypePromises.set(url, promise);
    return promise;
  }

  async function loadWalker(site) {
    try {
      const config = window.BRO.CONFIG || {};
      const customUrl = site.modelKey ? config[site.modelKey] : null;
      const urls = [...new Set([customUrl].filter(Boolean))];
      let prototype = null;
      let loadedUrl = null;
      let lastError = null;
      for (const url of urls) {
        try {
          prototype = await loadPrototype(url);
          loadedUrl = url;
          break;
        } catch (error) {
          lastError = error;
          console.warn("[NPC] Configured roadside character model failed.", site.name, error);
        }
      }
      if (!prototype) throw lastError || new Error("No roadside model could be loaded.");

      const model = cloneModel(prototype.model);
      model.name = site.name + "_Model";
      const root = new THREE.Group();
      root.name = site.name;
      root.position.set(site.x, 0, site.z);
      root.rotation.y = site.direction > 0 ? Math.PI : 0;
      root.add(model);
      scene.add(root);

      let mixer = null;
      if (prototype.animations.length) {
        mixer = new THREE.AnimationMixer(model);
        const walkClip = prototype.animations.find((clip) => /walk/i.test(clip.name)) ||
          prototype.animations.find((clip) => /run|move/i.test(clip.name)) || prototype.animations[0];
        const walkAction = mixer.clipAction(walkClip);
        walkAction.setLoop(THREE.LoopRepeat, Infinity);
        walkAction.timeScale = 0.88;
        walkAction.play();
      }

      const walker = {
        root, model, mixer, direction: site.direction, speed: 0.85,
        baseZ: site.z, site, staticTime: 0, loadedUrl
      };
      walkers.push(walker);
      console.info("[NPC] Roadside character added:", site.name, loadedUrl);
      return walker;
    } catch (error) {
      console.error("[NPC] Could not add roadside pedestrian:", site.name, error);
      return null;
    }
  }

  function init(targetScene) {
    if (started || !targetScene) return;
    started = true;
    scene = targetScene;
    console.info("[NPC] Roadside character streaming initialized.");
  }

  function loadNearest(position) {
    if (!position || !scene || pending.size) return null;
    const config = window.BRO.CONFIG || {};
    const next = sites
      .filter((site) => !site.loaded && !site.loading && site.modelKey && config[site.modelKey])
      .map((site) => ({
        site,
        distance: Math.hypot(position.x - site.x, position.z - site.z)
      }))
      .sort((a, b) => a.distance - b.distance)[0];

    if (!next || next.distance > 145) return null;
    const site = next.site;
    site.loading = true;
    pending.add(site.name);
    return loadWalker(site)
      .then((walker) => {
        site.loaded = Boolean(walker);
        return walker;
      })
      .finally(() => {
        site.loading = false;
        pending.delete(site.name);
      });
  }

  function update(deltaSeconds = 1 / 30) {
    const dt = Math.min(Math.max(deltaSeconds, 0), 0.1);
    walkers.forEach((walker) => {
      if (walker.mixer) walker.mixer.update(dt);
      else {
        walker.staticTime += dt * 8;
        walker.model.position.y = Math.abs(Math.sin(walker.staticTime)) * 0.035;
        walker.model.rotation.z = Math.sin(walker.staticTime) * 0.012;
      }
      walker.root.position.z += walker.direction * walker.speed * dt;
      if (walker.root.position.z > walker.baseZ + WALKER_BOUNDS) {
        walker.direction = -1;
        walker.root.rotation.y = 0;
      } else if (walker.root.position.z < walker.baseZ - WALKER_BOUNDS) {
        walker.direction = 1;
        walker.root.rotation.y = Math.PI;
      }
    });
  }

  return { init, update, loadNearest, get walkers() { return walkers; } };
})();
