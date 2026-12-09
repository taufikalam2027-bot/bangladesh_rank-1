window.BRO = window.BRO || {};

window.BRO.Cheats = {
  init(state) {
    const panel = document.getElementById("cheat-panel");
    const input = document.getElementById("cheat-input");
    const btn = document.getElementById("cheat-btn");

    window.addEventListener("keydown", (e) => {
      if (e.key.toLowerCase() === "c") {
        panel.style.display = panel.style.display === "block" ? "none" : "block";
      }
    });

    btn.addEventListener("click", () => {
      const code = input.value.trim();
      const pPos = state.player.mesh.position;
      if (code === "1111") {
        state.activeBus = window.BRO.Bus.create(state.scene, pPos.x + 6, pPos.z - 6, "hanif");
      } else if (code === "1122") {
        state.activeBus = window.BRO.Bus.create(state.scene, pPos.x + 6, pPos.z - 6, "shyamoli");
      } else if (code === "2222") {
        state.superSpeed = !state.superSpeed;
      } else if (code === "3333") {
        state.isNight = !state.isNight;
        window.BRO.Graphics.setNight(state.scene, state.isNight);
      } else if (code === "4444") {
        state.ammo = 999;
        document.getElementById("ammo-label").textContent = "অস্ত্র: পিস্তল (999)";
      } else if (code === "5555") {
        state.superJump = !state.superJump;
      }
      input.value = "";
    });
  }
};
