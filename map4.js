window.BRO = window.BRO || {};

window.BRO.Map4 = {
  all64: [
    // ঢাকা বিভাগ (১৩)
    { d: "ঢাকা", div: "ঢাকা", x: 0, z: 0 },
    { d: "গাজীপুর", div: "ঢাকা", x: 10, z: 75 },
    { d: "নারায়ণগঞ্জ", div: "ঢাকা", x: 55, z: -25 },
    { d: "নরসিংদী", div: "ঢাকা", x: 95, z: 35 },
    { d: "মুন্সিগঞ্জ", div: "ঢাকা", x: 20, z: -65 },
    { d: "মানিকগঞ্জ", div: "ঢাকা", x: -75, z: 15 },
    { d: "টাঙ্গাইল", div: "ঢাকা", x: -55, z: 115 },
    { d: "কিশোরগঞ্জ", div: "ঢাকা", x: 130, z: 105 },
    { d: "ফরিদপুর", div: "ঢাকা", x: -105, z: -85 },
    { d: "গোপালগঞ্জ", div: "ঢাকা", x: -90, z: -155 },
    { d: "মাদারীপুর", div: "ঢাকা", x: -35, z: -135 },
    { d: "রাজবাড়ী", div: "ঢাকা", x: -135, z: -45 },
    { d: "শরীয়তপুর", div: "ঢাকা", x: 15, z: -125 },

    // চট্টগ্রাম বিভাগ (১১)
    { d: "চট্টগ্রাম", div: "চট্টগ্রাম", x: 280, z: -190 },
    { d: "কক্সবাজার", div: "চট্টগ্রাম", x: 310, z: -320 },
    { d: "কুমিল্লা", div: "চট্টগ্রাম", x: 165, z: -55 },
    { d: "ব্রাহ্মণবাড়িয়া", div: "চট্টগ্রাম", x: 165, z: 25 },
    { d: "চাঁদপুর", div: "চট্টগ্রাম", x: 95, z: -110 },
    { d: "ফেনী", div: "চট্টগ্রাম", x: 220, z: -125 },
    { d: "লক্ষ্মীপুর", div: "চট্টগ্রাম", x: 145, z: -155 },
    { d: "নোয়াখালী", div: "চট্টগ্রাম", x: 185, z: -175 },
    { d: "রাঙ্গামাটি", div: "চট্টগ্রাম", x: 345, z: -155 },
    { d: "খাগড়াছড়ি", div: "চট্টগ্রাম", x: 325, z: -95 },
    { d: "বান্দরবান", div: "চট্টগ্রাম", x: 345, z: -245 },

    // রাজশাহী বিভাগ (৮)
    { d: "রাজশাহী", div: "রাজশাহী", x: -290, z: 85 },
    { d: "বগুড়া", div: "রাজশাহী", x: -165, z: 165 },
    { d: "পাবনা", div: "রাজশাহী", x: -175, z: 25 },
    { d: "সিরাজগঞ্জ", div: "রাজশাহী", x: -125, z: 95 },
    { d: "নাটোর", div: "রাজশাহী", x: -235, z: 75 },
    { d: "নওগাঁ", div: "রাজশাহী", x: -255, z: 165 },
    { d: "চাঁপাইনবাবগঞ্জ", div: "রাজশাহী", x: -355, z: 105 },
    { d: "জয়পুরহাট", div: "রাজশাহী", x: -225, z: 215 },

    // খুলনা বিভাগ (১০)
    { d: "খুলনা", div: "খুলনা", x: -165, z: -235 },
    { d: "বাগেরহাট", div: "খুলনা", x: -125, z: -275 },
    { d: "সাতক্ষীরা", div: "খুলনা", x: -235, z: -255 },
    { d: "যশোর", div: "খুলনা", x: -215, z: -175 },
    { d: "ঝিনাইদহ", div: "খুলনা", x: -225, z: -115 },
    { d: "মাগুরা", div: "খুলনা", x: -175, z: -115 },
    { d: "নড়াইল", div: "খুলনা", x: -165, z: -175 },
    { d: "কুষ্টিয়া", div: "খুলনা", x: -215, z: -55 },
    { d: "চুয়াডাঙ্গা", div: "খুলনা", x: -275, z: -95 },
    { d: "মেহেরপুর", div: "খুলনা", x: -315, z: -65 },

    // বরিশাল বিভাগ (৬)
    { d: "বরিশাল", div: "বরিশাল", x: -25, z: -225 },
    { d: "ভোলা", div: "বরিশাল", x: 55, z: -245 },
    { d: "পটুয়াখালী", div: "বরিশাল", x: -15, z: -295 },
    { d: "পিরোজপুর", div: "বরিশাল", x: -75, z: -245 },
    { d: "ঝালকাঠি", div: "বরিশাল", x: -55, z: -215 },
    { d: "বরগুনা", div: "বরিশাল", x: -65, z: -305 },

    // সিলেট বিভাগ (৪)
    { d: "সিলেট", div: "সিলেট", x: 295, z: 185 },
    { d: "মৌলভীবাজার", div: "সিলেট", x: 275, z: 115 },
    { d: "হবিগঞ্জ", div: "সিলেট", x: 215, z: 95 },
    { d: "সুনামগঞ্জ", div: "সিলেট", x: 225, z: 195 },

    // রংপুর বিভাগ (৮)
    { d: "রংপুর", div: "রংপুর", x: -185, z: 295 },
    { d: "দিনাজপুর", div: "রংপুর", x: -265, z: 285 },
    { d: "গাইবান্ধা", div: "রংপুর", x: -135, z: 235 },
    { d: "কুড়িগ্রাম", div: "রংপুর", x: -115, z: 305 },
    { d: "লালমনিরহাট", div: "রংপুর", x: -155, z: 345 },
    { d: "নীলফামারী", div: "রংপুর", x: -235, z: 345 },
    { d: "পঞ্চগড়", div: "রংপুর", x: -295, z: 385 },
    { d: "ঠাকুরগাঁও", div: "রংপুর", x: -315, z: 335 },

    // ময়মনসিংহ বিভাগ (৪)
    { d: "ময়মনসিংহ", div: "ময়মনসিংহ", x: 35, z: 175 },
    { d: "জামালপুর", div: "ময়মনসিংহ", x: -45, z: 195 },
    { d: "নেত্রকোণা", div: "ময়মনসিংহ", x: 115, z: 185 },
    { d: "শেরপুর", div: "ময়মনসিংহ", x: -25, z: 245 }
  ],

  init(state) {
    // ১. ৬৪ জেলার জন্য বিশাল গ্রাউন্ড ও প্রতিটি জেলার সাইনবোর্ড/স্থাপনা
    const bigGround = new THREE.Mesh(
      new THREE.PlaneGeometry(2000, 2000),
      new THREE.MeshStandardMaterial({ color: 0x2f6e3d, roughness: 0.95 })
    );
    bigGround.rotation.x = -Math.PI / 2;
    bigGround.position.y = -0.02;
    state.scene.add(bigGround);

    this.all64.forEach((item) => {
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(4.5, 2.5, 0.3),
        new THREE.MeshBasicMaterial({ map: window.BRO.Textures1.milestoneSign(item.d) })
      );
      sign.position.set(item.x + 8, 2.2, item.z - 6);
      const bldg = new THREE.Mesh(
        new THREE.BoxGeometry(10, 7, 10),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8 })
      );
      bldg.position.set(item.x - 14, 3.5, item.z - 12);
      state.scene.add(sign, bldg);
    });

    // ২. ৬৪ জেলার ইন্টার‍্যাক্টিভ ম্যাপ মেনু (M চাপলে খুলবে)
    const modal = document.createElement("div");
    modal.id = "map64-modal";
    modal.style.cssText = `
      position:fixed; inset:5% 8%; z-index:40; background:rgba(15,23,42,0.95);
      border:2px solid #006a4e; border-radius:16px; padding:20px; display:none;
      flex-direction:column; color:#fff; backdrop-filter:blur(10px);`;
    modal.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <h2 style="color:#4ade80;">বাংলাদেশ ৬৪ জেলা ম্যাপ (যেকোনো জেলায় ক্লিক করে যান)</h2>
        <button id="close-map64" style="padding:6px 14px; background:#dc2626; color:#fff; border:none; border-radius:8px; cursor:pointer;">বন্ধ (M)</button>
      </div>
      <div id="map64-grid" style="display:grid; grid-template-columns:repeat(auto-fill,minmax(145px,1fr)); gap:8px; overflow-y:auto; padding-right:6px;"></div>
    `;
    document.body.appendChild(modal);

    const grid = document.getElementById("map64-grid");
    this.all64.forEach((item) => {
      const btn = document.createElement("button");
      btn.textContent = `${item.d} (${item.div})`;
      btn.style.cssText = "padding:8px; background:#1e293b; color:#e2e8f0; border:1px solid #334155; border-radius:8px; cursor:pointer; font-size:12px; text-align:left;";
      btn.onclick = () => {
        const target = state.inBus ? state.activeBus.mesh : state.player.mesh;
        target.position.set(item.x, 0, item.z);
        window.BRO.Map1.setDistrictLabel(`${item.div} বিভাগ • ${item.d} জেলা`);
        modal.style.display = "none";
      };
      grid.appendChild(btn);
    });

    document.getElementById("close-map64").onclick = () => (modal.style.display = "none");
    window.addEventListener("keydown", (e) => {
      if (e.key.toLowerCase() === "m") {
        modal.style.display = modal.style.display === "flex" ? "none" : "flex";
      }
    });
  }
};

window.addEventListener("load", () => {
  if (window.BRO.state) window.BRO.Map4.init(window.BRO.state);
});
