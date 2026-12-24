window.BRO = window.BRO || {};

window.BRO.Station = (() => {
  let scene = null;
  let built = false;
  let stationRoot = null;
  let stationLoadPromise = null;
  let audioContext = null;
  let lastAnnouncement = 0;

  function ensureAudio() {
    if (!audioContext && window.BRO.Railway && window.BRO.Railway.getAudioContext) {
      audioContext = window.BRO.Railway.getAudioContext();
    }
    if (!audioContext) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return false;
      audioContext = new AudioCtor();
    }
    if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
    return true;
  }

  function announce(text) {
    const now = performance.now();
    if (now - lastAnnouncement < 12000) return;
    lastAnnouncement = now;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const message = new SpeechSynthesisUtterance(text);
      message.lang = "bn-BD";
      message.rate = 0.9;
      message.pitch = 0.96;
      window.speechSynthesis.speak(message);
    } else if (ensureAudio() && audioContext) {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 740;
      gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.055, audioContext.currentTime + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.4);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.42);
    }
  }

  function whistle() {
    if (!ensureAudio() || !audioContext) return;
    const now = audioContext.currentTime;
    [0, 0.24].forEach((offset, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(index ? 1040 : 880, now + offset);
      oscillator.frequency.linearRampToValueAtTime(index ? 900 : 760, now + offset + 0.9);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(0.13, now + offset + 0.08);
      gain.gain.setValueAtTime(0.13, now + offset + 0.62);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.98);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(now + offset);
      oscillator.stop(now + offset + 1.02);
    });
  }

  async function ensureModelLoaded() {
    if (stationRoot) return stationRoot;
    if (stationLoadPromise) return stationLoadPromise;
    if (!scene || !window.BRO.VehicleModels) return null;

    const url = (window.BRO.CONFIG || {}).trainStationModelUrl;
    if (!url) {
      console.error("[Station] trainStationModelUrl is missing.");
      return null;
    }

    stationLoadPromise = (async () => {
      const bytes = await window.BRO.VehicleModels.readModel(url);
      const gltf = await window.BRO.VehicleModels.parseAsset(bytes);
      window.BRO.VehicleModels.releaseModel(url);

      const model = gltf.scene;
      model.name = "HuggingFaceMeherpurRailwayStation";
      model.updateMatrixWorld(true);
      let bounds = new THREE.Box3().setFromObject(model);
      const originalSize = bounds.getSize(new THREE.Vector3());
      if (originalSize.y < 0.001) throw new Error("Station model has no usable height.");

      // The Hugging Face export is normalized to roughly one world unit high.
      // Fit it to a real station-scale building while preserving its proportions.
      const scale = 7.2 / originalSize.y;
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

      const placement = new THREE.Group();
      placement.name = "MeherpurRailwayStationModel";
      placement.position.set(118, 0, 8.5);
      placement.add(model);
      scene.add(placement);
      stationRoot = placement;
      console.info("[Station] Hugging Face station GLB loaded and fitted.", {
        width: originalSize.x * scale,
        height: originalSize.y * scale,
        depth: originalSize.z * scale
      });
      return stationRoot;
    })().catch((error) => {
      stationLoadPromise = null;
      console.error("[Station] Station GLB failed to load:", error);
      return null;
    });

    return stationLoadPromise;
  }

  function build(targetScene) {
    if (built || !targetScene) return;
    scene = targetScene;
    if (window.BRO.StationAccess) {
      window.BRO.StationAccess.build(scene, 118, 6.1);
    }
    built = true;
    console.info("[Station] Access road and entrance are ready; station building streams separately.");
  }

  function trainApproaching() {
    announce("যাত্রীদের অবগতির জন্য জানানো যাচ্ছে, একটি ট্রেন স্টেশনে প্রবেশ করছে। দয়া করে নিরাপদ দূরত্ব বজায় রাখুন এবং প্ল্যাটফর্মের হলুদ লাইন অতিক্রম করবেন না।");
    whistle();
  }

  function trainArrived() {
    announce("ট্রেনটি স্টেশনে এসে পৌঁছেছে। যাত্রীদের সাবধানে ওঠানামা করার অনুরোধ করা হচ্ছে।");
  }

  function trainDeparting() {
    announce("ট্রেনটি কিছুক্ষণের মধ্যে স্টেশন ছেড়ে যাবে। সকল যাত্রীকে ট্রেনে উঠে পড়ার অনুরোধ করা হচ্ছে।");
  }

  return {
    build,
    ensureModelLoaded,
    trainApproaching,
    trainArrived,
    trainDeparting,
    engineWhistle: whistle
  };
})();
