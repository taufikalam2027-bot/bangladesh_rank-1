window.BRO = window.BRO || {};

window.BRO.Bus1 = {
  createDetailed(scene, x, z, model = "hanif") {
    const bus = window.BRO.Bus.create(scene, x, z, model);
    bus.doorOpen = false;
    bus.toggleDoor = function () {
      if (!this.importedModel) return false;
      const doors = [];
      this.importedModel.traverse((node) => {
        if (node.isObject3D && /door|door_pivot|hinge/i.test(node.name || "")) doors.push(node);
      });
      if (!doors.length) return false;
      this.doorOpen = !this.doorOpen;
      doors.forEach((door) => {
        if (door.userData.busDoorClosedY === undefined) door.userData.busDoorClosedY = door.rotation.y;
        door.rotation.y = door.userData.busDoorClosedY + (this.doorOpen ? Math.PI / 2 : 0);
      });
      return true;
    };
    return bus;
  }
};