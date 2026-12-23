��h��.��^��-�M4��w�~��׬"#a71927"; ctx.textAlign = "center";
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
