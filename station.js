window.BRO = window.BRO || {};

window.BRO.Station = (() => {
  let scene = null;
  let built = false;
  let announcementTimer = 0;
  let audioContext = null;
  let lastAnnouncement = 0;
  let stationSign = null;

  const mats = {};
  function mat(name, color, extra = {}) {
    if (!mats[name]) mats[name] = new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...extra });
    return mats[name];
  }
  function box(parent, w, h, d, material, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.broSolid = true;
    parent.add(m);
    return m;
  }
  function cylinder(parent, rt, rb, h, material, x, y, z, segments = 12) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segments), material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.userData.broSolid = true;
    parent.add(m);
    return m;
  }
  function ensureAudio() {
    if (!audioContext) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      audioContext = new Ctx();
    }
    if (audioContext.state === "suspended") audioContext.resume();
    return true;
  }
  function announce(text) {
    const now = Date.now();
    if (now - lastAnnouncement < 12000) return;
    lastAnnouncement = now;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const msg = new SpeechSynthesisUtterance(text);
      msg.lang = "bn-BD";
      msg.rate = 0.88;
      msg.pitch = 0.95;
      window.speechSynthesis.speak(msg);
    } else if (ensureAudio()) {
      // Audible fallback PA chime when speech synthesis is unavailable.
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.frequency.value = 740;
      gain.gain.value = 0.07;
      osc.connect(gain); gain.connect(audioContext.destination);
      osc.start(); osc.stop(audioContext.currentTime + 0.35);
    }
  }
  function whistle() {
    if (!ensureAudio()) return;
    const now = audioContext.currentTime;
    [0, 0.22].forEach((offset, i) => {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(i ? 1040 : 880, now + offset);
      osc.frequency.linearRampToValueAtTime(i ? 900 : 760, now + offset + 0.85);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(0.16, now + offset + 0.08);
      gain.gain.setValueAtTime(0.16, now + offset + 0.62);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.95);
      osc.connect(gain); gain.connect(audioContext.destination);
      osc.start(now + offset); osc.stop(now + offset + 1);
    });
  }

  function build(targetScene) {
    if (built || !targetScene) return;
    scene = targetScene;
    const platform = new THREE.Group();
    platform.name = "BangladeshRailwayStationPlatform";
    // The station sits beside the eastbound rail, clear of the highway crossing.
    const cx = 118, cz = 6.1, length = 92, width = 5.0, top = 0.72;
    const concrete = mat("platformConcrete", 0xbab8ad);
    const edge = mat("platformEdge", 0xe8d7a0);
    const red = mat("stationRed", 0xb51f2b, { roughness: 0.62 });
    const cream = mat("stationCream", 0xe9e1ce);
    const roof = mat("stationRoof", 0x68777b, { metalness: 0.38, roughness: 0.52 });
    const dark = mat("stationDark", 0x303b3e);
    const glass = mat("stationGlass", 0x6b9ba0, { metalness: 0.12, roughness: 0.22 });
    const yellow = mat("tactileYellow", 0xe5b82e);
    const wood = mat("benchWood", 0x79543b);

    // Raised concrete slab, fascia, coping and tactile warning strip.
    const platformDeck = box(platform, length, 0.72, width, concrete, cx, top / 2, cz);
    platformDeck.userData.walkable = true;
    platformDeck.userData.broSolid = true;
    box(platform, length + 0.4, 0.18, 0.18, edge, cx, top - 0.09, cz - width / 2 + 0.03);
    box(platform, length, 0.12, 0.52, yellow, cx, top + 0.07, cz - width / 2 + 0.43);
    for (let x = cx - length / 2 + 1; x < cx + length / 2 - 1; x += 1.35) {
      box(platform, 0.62, 0.025, 0.16, mat("tactileDots", 0xf6e6a6), x, top + 0.09, cz - width / 2 + 0.43);
    }
    // Long canopy with a shallow pitched corrugated roof and gutters.
    box(platform, length - 8, 0.22, 7.2, roof, cx, 5.35, cz + 0.35);
    box(platform, length - 8, 0.12, 0.22, dark, cx, 5.18, cz - 3.25);
    box(platform, length - 8, 0.12, 0.22, dark, cx, 5.18, cz + 3.95);
    // Roof ribs, supports and red-painted columns.
    for (let x = cx - length / 2 + 6; x <= cx + length / 2 - 6; x += 10) {
      for (const z of [cz - 2.75, cz + 3.75]) {
        cylinder(platform, 0.18, 0.22, 4.55, red, x, 3.0, z, 10);
        box(platform, 0.58, 0.16, 0.58, dark, x, 0.82, z);
        box(platform, 0.42, 0.18, 0.42, red, x, 5.0, z);
      }
      box(platform, 0.09, 0.11, 6.2, dark, x, 5.17, cz + 0.45);
    }
    // Platform lights under the canopy.
    const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffd98a, emissiveIntensity: 0.7 });
    for (let x = cx - 34; x <= cx + 34; x += 17) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.22), lampMat);
      lamp.position.set(x, 5.0, cz + 0.45);
      platform.add(lamp);
    }
    // Benches with steel legs and timber slats.
    for (const x of [cx - 27, cx - 3, cx + 21]) {
      for (let z = cz + 1.0; z <= cz + 1.8; z += 0.22) box(platform, 3.3, 0.12, 0.13, wood, x, 1.35, z);
      for (const dx of [-1.25, 1.25]) {
        box(platform, 0.12, 0.95, 0.12, dark, x + dx, 0.98, cz + 1.4);
        box(platform, 0.12, 0.12, 0.85, dark, x + dx, 1.58, cz + 1.4);
      }
      box(platform, 3.3, 0.12, 0.12, wood, x, 1.85, cz + 1.85);
    }
    // Station office / waiting room behind the canopy.
    box(platform, 19, 3.7, 7.0, cream, cx + 25, 2.55, cz + 8.0);
    box(platform, 19.5, 0.22, 7.5, roof, cx + 25, 4.52, cz + 8.0);
    box(platform, 5.8, 1.2, 0.12, dark, cx + 25, 3.15, cz + 4.42);
    box(platform, 5.3, 0.82, 0.05, mat("signWhite", 0xf7f0df), cx + 25, 3.15, cz + 4.34);
    // Glass windows and a door on the station building.
    for (const x of [cx + 19, cx + 25, cx + 31]) {
      box(platform, 2.6, 1.45, 0.12, glass, x, 2.65, cz + 4.35);
      box(platform, 2.8, 0.09, 0.16, dark, x, 3.4, cz + 4.28);
    }
    box(platform, 1.25, 2.25, 0.14, wood, cx + 34, 1.85, cz + 4.3);
    // Platform name board and bilingual railway signage.
    box(platform, 11.5, 1.7, 0.2, red, cx - 29, 4.1, cz + 3.0);
    box(platform, 10.9, 1.25, 0.06, cream, cx - 29, 4.1, cz + 2.87);
    // Sign text is a canvas texture so it remains crisp at game distance.
    const canvas = document.createElement("canvas");
    canvas.width = 1024; canvas.height = 256;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#eee7d5"; ctx.fillRect(0, 0, 1024, 256);
    ctx.fillStyle = "#a71927"; ctx.textAlign = "center";
    ctx.font = "bold 62px Arial"; ctx.fillText("MEHERPUR RAILWAY STATION", 512, 105);
    ctx.font = "bold 44px Arial"; ctx.fillText("BANGLADESH RAILWAY", 512, 183);
    const signTexture = new THREE.CanvasTexture(canvas);
    const signFace = new THREE.Mesh(new THREE.PlaneGeometry(10.7, 1.15), new THREE.MeshBasicMaterial({ map: signTexture }));
    signFace.position.set(cx - 29, 4.1, cz + 2.82);
    signFace.rotation.y = Math.PI; // Face the highway / station entrance.
    platform.add(signFace);
    // PA loudspeakers on selected canopy columns.
    for (const x of [cx - 35, cx - 5, cx + 35]) {
      const speaker = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.42), dark);
      speaker.position.set(x, 4.35, cz + 3.1);
      platform.add(speaker);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.22, 12), dark);
      cone.rotation.x = Math.PI / 2;
      cone.position.set(x, 4.35, cz + 2.82);
      platform.add(cone);
    }
    // Access ramp and stairs at both ends.
    for (const x of [cx - 43, cx + 43]) {
      const ramp = box(platform, 5.5, 0.22, 2.6, concrete, x, 0.38, cz + 3.7);
      ramp.rotation.z = x < cx ? -0.08 : 0.08;
      ramp.userData.walkable = true;
      ramp.userData.broSolid = true;
      // Four separate tread levels make the platform genuinely climbable.
      for (let i = 0; i < 4; i++) {
        const step = box(platform, 2.0, 0.18, 0.48, concrete, x, 0.09 + i * 0.18, cz + 1.4 + i * 0.5);
        step.userData.walkable = true;
        step.userData.broSolid = true;
      }
    }

    scene.add(platform);
    if (window.BRO.StationAccess) window.BRO.StationAccess.build(scene, cx, cz);
    stationSign = platform;
    built = true;
    console.info("[Station] Platform, ticket office, access road, parking and entrance sign constructed.");
  }

  function trainApproaching() {
    announce("যাত্রীদের অবগতির জন্য জানানো যাচ্ছে, একটি ট্রেন স্টেশনে প্রবেশ করছে। দয়া করে নিরাপদ দূরত্ব বজায় রাখুন এবং প্ল্যাটফর্মের হলুদ লাইন অতিক্রম করবেন না।");
  }
  function trainArrived() {
    announce("ট্রেনটি স্টেশনে এসে পৌঁছেছে। যাত্রীদের সাবধানে ওঠানামা করার অনুরোধ করা হচ্ছে।");
  }
  function trainDeparting() {
    announce("ট্রেনটি কিছুক্ষণের মধ্যে স্টেশন ছেড়ে যাবে। সকল যাত্রীকে ট্রেনে উঠে পড়ার অনুরোধ করা হচ্ছে।");
  }
  function engineWhistle() { whistle(); }

  return { build, trainApproaching, trainArrived, trainDeparting, engineWhistle };
})();
