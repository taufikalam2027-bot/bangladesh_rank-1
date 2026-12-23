window.BRO = window.BRO || {};

window.BRO.TrainCarriages = {
  count: 11,

  async load() {
    const config = window.BRO.CONFIG || {};
    const prototype = await window.BRO.TrainModelUtils.prototype(
      config.trainCarriageModelUrl,
      "TrainCarriage",
      8.2
    );

    // One remote GLB request, eleven independent scene objects. Geometry and
    // materials are shared to avoid eleven downloads and unnecessary GPU memory.
    const cars = [];
    for (let index = 0; index < this.count; index++) {
      const car = window.BRO.TrainModelUtils.clonePart(
        prototype,
        "TrainCarriage_" + String(index + 1).padStart(2, "0")
      );
      car.userData.carriageNumber = index + 1;
      cars.push(car);
    }
    return cars;
  }
};