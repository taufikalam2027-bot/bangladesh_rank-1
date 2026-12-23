window.BRO = window.BRO || {};

// Vehicle controller only. The visible bus comes exclusively from the supplied Hanif GLB.
window.BRO.Bus = {
  create(scene, x, z) {
    const group = new THREE.Group();
    group.name = "HanifBus";
    const headLightL = new THREE.SpotLight(0xfef9c3, 2, 45, Math.PI / 6, 0.4);
    headLightL.position.set(-1.1, 1.2, -5.5);
    headLightL.target.position.set(-1.1, 0.5, -20);
    group.add(headLightL, headLightL.target);
    group.position.set(x, 0, z);
    scene.add(group);

    return {
      mesh: group,
      steering: null,
      wheels: [],
      importedWheels: [],
      importedDoors: [],
      importedWipers: [],
      doorOpen: false,
      toggleDoor() {
        if (!this.importedDoors || !this.importedDoors.length) return false;
        this.doorOpen = !this.doorOpen;
        this.importedDoors.forEach((door) => {
          if (door.userData.busDoorClosedY === undefined) door.userData.busDoorClosedY = door.rotation.y;
          door.rotation.y = door.userData.busDoorClosedY + (this.doorOpen ? Math.PI / 2 : 0);
        });
        return true;
      },
      headLightL,
      lightsOn: true,
      toggleLights() {
        this.lightsOn = !this.lightsOn;
        this.headLightL.intensity = this.lightsOn ? 2 : 0;
      },
      playHorn() {
        if (window.BRO.CONFIG.busHornUrl) {
          new Audio(window.BRO.CONFIG.busHornUrl).play().catch(() => {});
          return;
        }
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        const context = new AudioContextClass();
        [330, 415].forEach((frequency) => {
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          oscillator.type = "sawtooth";
          oscillator.frequency.value = frequency;
          gain.gain.setValueAtTime(0.12, context.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.45);
          oscillator.connect(gain);
          gain.connect(context.destination);
          oscillator.start();
          oscillator.stop(context.currentTime + 0.45);
        });
      }
    };
  }
};