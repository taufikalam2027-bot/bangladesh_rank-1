window.BRO = window.BRO || {};

window.BRO.Bus2 = {
  attachWiperAndPhysics(busObj) {
    if (!busObj || busObj.hasBus2) return;
    busObj.hasBus2 = true;

    const wiperMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    const wiperL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 0.05), wiperMat);
    wiperL.position.set(-0.7, 1.9, -5.52);
    const wiperR = wiperL.clone();
    wiperR.position.x = 0.7;

    busObj.mesh.add(wiperL, wiperR);
    busObj.wiperL = wiperL;
    busObj.wiperR = wiperR;
  },

  update(busObj) {
    if (!busObj) return;
    if (!busObj.hasBus2) this.attachWiperAndPhysics(busObj);

    if (window.BRO.Graphics1 && window.BRO.Graphics1.isRaining) {
      const ang = Math.sin(performance.now() * 0.008) * 0.6;
      busObj.wiperL.rotation.z = ang;
      busObj.wiperR.rotation.z = ang;
    } else {
      busObj.wiperL.rotation.z = 0;
      busObj.wiperR.rotation.z = 0;
    }
  }
};
