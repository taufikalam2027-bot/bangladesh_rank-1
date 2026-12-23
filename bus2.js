window.BRO = window.BRO || {};

window.BRO.Bus2 = {
  attachWiperAndPhysics(busObj) {
    if (!busObj) return;
    if (!busObj.importedWipers) busObj.importedWipers = [];
    if (busObj.importedModel && !busObj.wipersScanned) {
      busObj.importedModel.traverse((node) => {
        if (/wiper/i.test(node.name || "")) busObj.importedWipers.push(node);
      });
      busObj.wipersScanned = true;
    }
    busObj.hasBus2 = true;
  },

  update(busObj) {
    if (!busObj) return;
    this.attachWiperAndPhysics(busObj);
    if (!busObj.importedWipers || !busObj.importedWipers.length) return;
    const angle = window.BRO.Graphics1 && window.BRO.Graphics1.isRaining
      ? Math.sin(performance.now() * 0.008) * 0.6 : 0;
    busObj.importedWipers.forEach((wiper) => { wiper.rotation.z = angle; });
  }
};