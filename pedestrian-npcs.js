window.BRO = window.BRO || {};

window.BRO.PedestrianNPCs = (() => {
  let scene = null;
  let started = false;
  let prototypePromise = null;
  let characterPrototype = null;
  let animationClips = [];
  const walkers = [];
  const pending = new Set();
  const WALKER_BOUNDS = 34;

  const sites = [
    { name: "RoadsideWalker_01", x: -11.2, z: -25, direction: 1 },
    { name: "RoadsideWalker_02", x: 11.2, z: 42, direction: -1 },
    { name: "RoadsideWalker_03", x: -11.2, z: 112, direction: 1 },
    { name: "RoadsideWalker_04", x: 11.2, z: 188, direction: -1 },
    { name: "RoadsideWalker_05", x: -11.2, z: 278, direction: 1 },
    { name: "RoadsideWalker_06", x: 11.2, z: 365, direction: -1 },
    { name: "RoadsideWalker_07", x: -11.2, z: 455, direction: 1 },
    { name: "RoadsideWalker_08", x: 11.2, z: -160, direction: -1 },
    { name: "RoadsideWalker_09", x: -11.2, z: -330, direction: 1 },
    { name: "RoadsideWalker_10", x: 11.2, z: 525, direction: -1 }
  ];

  async function loadPrototype() {
    if (characterPrototype) return characterPrototype;
    if (prototypePromise) return prototypePromise;
    const url = (window.BRO.CONFIG || {}).walkingCharacterModelUrl;
    if (!url || !window.BRO.VehicleModels) throw new Error("Animated pedestrian model is not configured.");

    prototypePromise = (async () => {
      const bytes = await window.BRO.VehicleModels.readModel(url);
      const gltf = await window.BRO.VehicleModels.parseAsset(bytes);
      window.BRO.VehicleModels.releaseModel(url);
      if (!gltf.animations || !gltf.animations.length) {
        throw new Error("The pedestrian model has no skeletal animation clips.");
      }

      const model = gltf.scene;
      model.name = "AnimatedPedestrianPrototype";
      model.updateMatrixWorld(true);
      let bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      const scale = 1.78 / Math.max(size.y, 0.001);
      model.scale.multiplyScalar(scale);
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

      characterPrototype = model;
      animationClips = gltf.animations;
      console.info("[NPC] Rigged walking character ready.", animationClips.map(clip => clip.name));
      return characterPrototype;
    })().catch((error) => {
      prototypePromise = null;
      console.error("[NPC] Animated character model failed:", error);
      throw error;
    });

    return prototypePromise;
  }

  async function loadWalker(site) {
    try {
      const prototype = await loadPrototype();
      const model = THREE.SkeletonUtils
        ? THREE.SkeletonUtils.clone(prototype)
        : prototype.clone(true);
      model.name = site.name + "_Rig";
      const root = new THREE.Group();
      root.name = site.name;
      root.position.set(site.x, 0, site.z);
      root.rotation.y = site.direction > 0 ? Math.PI : 0;
      root.add(model);
      scene.add(root);

      const mixer = new THREE.AnimationMixer(model);
      const walkClip =
        animationClips.find(clip => /walk/i.test(clip.name)) ||
        animationClips.find(clip => /run|move/i.test(clip.name)) ||
        animationClips[0];
      const walkAction = mixer.clipAction(walkClip);
      walkAction.setLoop(THREE.LoopRepeat, Infinity);
      walkAction.timeScale = 0.88;
      walkAction.play();

      const walker = {
        root,
        mixer,
        direction: site.direction,
        speed: 0.95,
        baseZ: site.z,
        site
      };
      walkers.push(walker);
      console.info("[NPC] Roadside pedestrian added:", site.name, walkClip.name);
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
    console.info("[NPC] Roadside pedestrian streaming initialized.");
  }

  function loadNearest(position) {
    if (!position || !scene || pending.size) return null;
    const next = sites
      .filter(site => !site.loaded && !site.loading)
      .map(site => ({
        site,
        distance: Math.hypot(position.x - site.x, position.z - site.z)
      }))
      .sort((a, b) => a.distance - b.distance)[0];

    if (!next || next.distance > 145) return null;
    const site = next.site;
    site.loading = true;
    pending.add(site.name);
    return loadWalker(site)
      .then(walker => {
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
      walker.mixer.update(dt);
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

  return {
    init,
    update,
    loadNearest,
    get walkers() { return walkers; }
  };
})();
