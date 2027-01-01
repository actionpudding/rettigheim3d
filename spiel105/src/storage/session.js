const rtgTesting = ["test", "qa"].some((key) => new URLSearchParams(location.search).get(key) === "1");
const rtgStorage = (() => {
  if (!rtgTesting) return () => window.localStorage;
  const values = new Map();
  const memory = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  };
  return () => memory;
})();
