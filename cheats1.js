window.BRO = window.BRO || {};

window.BRO.Cheats1 = {
  init(state) {
    const btn = document.getElementById("cheat-btn");
    const input = document.getElementById("cheat-input");
    if (!btn) return;

    btn.addEventListener("click", () => {
      const code = input.value.trim();
      const p = state.player.mesh.position;

      if (code === "6666") {
        state.activeBus = window.BRO.Bus1.createDetailed(state.scene, p.x + 6, p.z - 6, "hino");
      } else if (code === "7777") {
        state.activeBus = window.BRO.Bus1.createDetailed(state.scene, p.x + 6, p.z - 6, "mercedes");
      } else if (code === "8888") {
        window.BRO.Graphics1.toggleRain();
      } else if (code === "9999") {
        const target = state.inBus ? state.activeBus.mesh : state.player.mesh;
        target.position.set(170, 0, -100);
        window.BRO.Map1.setDistrictLabel("চট্টগ্রাম বিভাগ • কক্সবাজার সমুদ্র");
      } else if (code === "0000") {
        document.getElementById("money").textContent = "৳ 1,00,000";
      }
    });
  }
};
