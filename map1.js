window.BRO = window.BRO || {};

window.BRO.Map1 = {
  divisions: [
    "ঢাকা", "চট্টগ্রাম", "রাজশাহী", "খুলনা",
    "বরিশাল", "সিলেট", "রংপুর", "ময়মনসিংহ"
  ],
  setDistrictLabel(name) {
    document.getElementById("district-label").textContent = name;
  }
};
