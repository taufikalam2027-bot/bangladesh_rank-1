window.BRO = window.BRO || {};

window.BRO.Bus2 = {
  attachWiperAndPhysics(busObj) {
    if (!busObj || busObj.hasBus2) return;
    busObj.hasBus2 = true;
    busObj.importedWipers = [];
    if (busObj.importedModel) {
      busObj.importedModel.traverse((node) => {
        if (node.isObject3D && /wiper/i.test(node.name || "")) busObj.importedWipers.push(node);
      });
    }
  },

  update(busObj) {
    if (!busObj) return;
    if (!busObj.hasBus2) this.attachWiperAndPhysics(busObj);
    if (busObj.importedModel && (!busObj.importedWipers || !busObj.importedWipers.length)) {
      this.attachWiperAndPhysics({ ...busObj, hasBus2: false });
    }
    if (!busObj.importedWipers || !busObj.importedWipers.length) return;
    const angle = window.BRO.Graphics1 && window.BRO.Graphics1.isRaining
      ? Math.sin(performance.now() * 0.008) * 0.6 : 0;
    busObj.importedWipers.forEach((wiper) => { wiper.rotation.z = angle; });
  }
};