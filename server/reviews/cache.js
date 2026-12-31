const HARD_EXPIRY_MS = 30 * 24 * 60 * 60 * 1000;
export const FRESHNESS_MS = 7 * 24 * 60 * 60 * 1000;
const memory = { value: null };

export function isExpired(value, now = Date.now()) {
  return !value?.fetchedAt || now - Date.parse(value.fetchedAt) > HARD_EXPIRY_MS;
}

export function createCache(config) {
  if (config.cacheDriver === "redis" && config.cacheUrl && config.cacheToken) {
    return {
      async get() {
        const response = await fetch(`${config.cacheUrl.replace(/\/$/, "")}/ws-reviews`, { headers: { Authorization: `Bearer ${config.cacheToken}` } });
        if (!response.ok) return null;
        const data = await response.json();
        return isExpired(data) ? null : data;
      },
      async set(value) {
        await fetch(`${config.cacheUrl.replace(/\/$/, "")}/ws-reviews`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${config.cacheToken}`, "Content-Type": "application/json" },
          body: JSON.stringify(value),
        });
      },
      async clear() {
        await fetch(`${config.cacheUrl.replace(/\/$/, "")}/ws-reviews`, { method: "DELETE", headers: { Authorization: `Bearer ${config.cacheToken}` } });
      },
    };
  }
  return {
    async get() {
      if (isExpired(memory.value)) {
        memory.value = null;
        return null;
      }
      return memory.value;
    },
    async set(value) {
      memory.value = value;
    },
    async clear() {
      memory.value = null;
    },
  };
}
