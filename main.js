²×hº×.¶Ø^•«-ãM4¡ý´ãž›Ê×¬0.12;
        player.mesh.position.y = groundY + 0.16;
        velY = 0;
        onGround = true;
      }
    }
    if (state.isFallen) {
      state.fallTimer -= dt;
      if (state.fallTimer <= 0) {
        state.isFallen = false;
        player.mesh.rotation.z = 0;
        player.mesh.rotation.x = 0;
        player.mesh.position.y = groundY;
      }
    } else if (performance.now() - state.lastDamageAt > 2200 && state.health < 100) {
      state.health = Math.min(100, state.health + 7 * dt);
    }
    const hudNow = performance.now();
    let healthHud = document.getElementById("bro-health-readout");
    if (!healthHud) {
      healthHud = document.createElement("div");
      healthHud.id = "bro-health-readout";
      healthHud.style.cssText = "position:fixed;right:20px;top:92px;z-index:12;padding:9px 13px;border-radius:9px;background:rgba(8,14,20,.76);border-left:3px solid #dc6262;color:#fff;font:600 14px Segoe UI,sans-serif;pointer-events:none";
      document.body.appendChild(healthHud);
    }
    if (hudNow - lastHudUpdate > 150) {
      healthHud.textContent = "HEALTH â€¢ " + Math.round(state.health) + "%";
      lastHudUpdate = hudNow;
    }
    if (window.BRO.BuildingInteraction) {
      window.BRO.BuildingInteraction.update(player.mesh.position);
    }
    if (!state.isFallen) player.update(dt, moving && !driving, false);

    const camOffset = new THREE.Vector3(
      0,
      state.inBus ? 6.5 : state.inTruck || state.inTrafficTruck ? 5.8 : 3.2,
      state.inBus ? 15 : state.inTruck || state.inTrafficTruck ? 13.5 : 6.8
    );
    camOffset.applyQuaternion(target.quaternion);
    camera.position.lerp(target.position.clone().add(camOffset), 0.12);
    camera.lookAt(target.position.clone().add(new THREE.Vector3(0, 1.8, 0)));

    if (driving) {
      let speedReadout = document.getElementById("bro-speed-readout");
      if (!speedReadout) {
        speedReadout = document.createElement("div");
        speedReadout.id = "bro-speed-readout";
        speedReadout.style.cssText = "position:fixed;left:20px;top:18px;z-index:12;padding:10px 14px;border-radius:9px;background:rgba(8,14,20,.72);border-left:3px solid #e6e1c5;color:#fff;font:600 14px Segoe UI,sans-serif;letter-spacing:.4px;pointer-events:none";
        document.body.appendChild(speedReadout);
      }
      const speed = isAnyTruck ? state.truckSpeed : state.busSpeed;
      if (hudNow - lastSpeedHudUpdate > 150) {
        speedReadout.textContent = (isAnyTruck ? "TRUCK â€¢ " : "BUS â€¢ ") + Math.round(Math.abs(speed) * 3.6) + " km/h";
        lastSpeedHudUpdate = hudNow;
      }
    } else {
      const speedReadout = document.getElementById("bro-speed-readout");
      if (speedReadout) speedReadout.remove();
    }

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
