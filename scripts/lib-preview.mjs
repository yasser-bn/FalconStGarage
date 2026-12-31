import { availableParallelism } from "node:os";
import { preview } from "vite";

/** Runs fn against an existing URL, or a preview server on a free port. */
export async function withSite(existingUrl, fn) {
  if (existingUrl) return fn(existingUrl);
  const server = await preview({ logLevel: "error", preview: { host: "127.0.0.1", port: 4180 } });
  try {
    return await fn(server.resolvedUrls.local[0]);
  } finally {
    await server.close();
  }
}

/** Runs jobs a few at a time, enough to be quick without flooding the machine. */
export async function pool(items, worker, size = Math.min(8, Math.max(2, Math.floor(availableParallelism() / 2)))) {
  const queue = [...items];
  await Promise.all(Array.from({ length: size }, async () => {
    while (queue.length) await worker(queue.shift());
  }));
}
