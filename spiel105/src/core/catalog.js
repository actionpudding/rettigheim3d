const Catalog = (() => {
  const entries = new Map();
  return Object.freeze({
    define(id, create) {
      if (entries.has(id)) throw Error("Doppelte Inhalts-ID " + id);
      entries.set(id, create);
    },
    read(id, ...context) {
      if (!entries.has(id)) throw Error("Unbekannte Inhalts-ID " + id);
      return entries.get(id)(...context);
    },
    ids() {
      return Array.from(entries.keys());
    },
  });
})();
