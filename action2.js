window.BRO = window.BRO || {};

window.BRO.Action2 = {
  wantedLevel: 0,
  health: 100,
  policeCars: [],

  init(state) {
    const hudBox = document.getElementById("top-right-hud");
    if (hudBox && !document.getElementById("wanted-stars")) {
      const stars = document.createElement("div");
      stars.id = "wanted-stars";
      stars.style.cssText = "font-size:16px; color:#facc15; margin-top:4px; letter-spacing:2px;";
      stars.textContent = "☆☆☆☆☆";

      const hpWrap = document.createElement("div");
      hpWrap.style.cssText = "width:100%; height:6px; background:#334155; border-radius:4px; margin-top:6px; overflow:hidden;";
      const hpBar = document.createElement("div");
      hpBar.id = "health-bar";
      hpBar.style.cssText = "width:100%; height:100%; background:#22c55e; transition:width 0.2s;";
      hpWrap.appendChild(hpBar);

      hudBox.appendChild(stars);
      hudBox.appendChild(hpWrap);
    }

    window.addEventListener("keydown", (e) => {
      if (e.key.toLowerCase() === "e" && state.hasGun && !state.inBus) {
        this.addWanted(state);
      }
      if (e.key === "0") this.clearWanted(state);
    });
    window.addEventListener("mousedown", () => {
      if (state.hasGun && !state.inBus) this.addWanted(state);
    });
  },

  addWanted(state) {
    if (this.wantedLevel < 5) this.wantedLevel++;
    this.renderStars();
    if (this.policeCars.length < this.wantedLevel) {
      this.spawnPoliceCar(state);
    }
  },

  clearWanted(state) {
    this.wantedLevel = 0;
    this.renderStars();
    this.policeCars.forEach((p) => state.scene.remove(p.mesh));
    this.policeCars = [];
  },

  renderStars() {
    const el = document.getElementById("wanted-stars");
    if (!el) return;
    el.textContent = "★".repeat(this.wantedLevel) + "☆".repeat(5 - this.wantedLevel);
  },

  spawnPoliceCar(state) {
    const car = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.1, 4.4),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc })
    );
    body.position.y = 0.75;
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.45, 4.42),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a })
    );
    stripe.position.y = 0.75;

    const sirenRed = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.3), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    sirenRed.position.set(-0.35, 1.4, 0);
    const sirenBlue = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.3), new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
    sirenBlue.position.set(0.35, 1.4, 0);

    car.add(body, stripe, sirenRed, sirenBlue);
    const pPos = state.player.mesh.position;
    car.position.set(pPos.x + (Math.random() > 0.5 ? 25 : -25), 0, pPos.z - 40);
    state.scene.add(car);
    this.policeCars.push({ mesh: car, sirenRed, sirenBlue });
  },

  update(state) {
    const targetPos = state.inBus ? state.activeBus.mesh.position : state.player.mesh.position;
    const blink = Math.floor(performance.now() / 180) % 2 === 0;

    this.policeCars.forEach((p) => {
      p.sirenRed.visible = blink;
      p.sirenBlue.visible = !blink;
      p.mesh.lookAt(targetPos.x, 0, targetPos.z);
      const dist = p.mesh.position.distanceTo(targetPos);
      if (dist > 6.5) {
        p.mesh.translateZ(0.28);
      } else if (Math.random() < 0.02 && this.health > 0) {
        this.health = Math.max(0, this.health - 2);
        const bar = document.getElementById("health-bar");
        if (bar) bar.style.width = this.health + "%";
      }
    });
  }
};
