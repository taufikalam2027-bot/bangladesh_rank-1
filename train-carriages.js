window.BRO = window.BRO || {};

window.BRO.TrainCarriages = (() => {
  let prototypePromise = null;
  let prototypeModel = null;
  const count = 11;

  async function ensurePrototype() {
    if (prototypeModel) return prototypeModel;
    if (!prototypePromise) {
      const config = window.BRO.CONFIG || {};
      prototypePromise = window.BRO.TrainModelUtils.prototype(
        config.trainCarriageModelUrl,
        "TrainCarriage",
        8.2
      ).then((model) => {
        prototypeModel = model;
        return model;
      }).catch((error) => {
        prototypePromise = null;
        throw error;
      });
    }
    return prototypePromise;
  }

  async function create(index) {
    const prototype = await ensurePrototype();
    return window.BRO.TrainModelUtils.clonePart(
      prototype,
      "TrainCarriage_" + String(index).padStart(2, "0")
    );
  }

  async function load() {
    const carriages = [];
    for (let index = 1; index <= count; index++) carriages.push(await create(index));
    return carriages;
  }

  return { count, create, load };
})();