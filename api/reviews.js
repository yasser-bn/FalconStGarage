import { publicReviews } from "../server/reviews/service.js";

export default async function handler(request, response) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed" });
  }
  try {
    const data = await publicReviews();
    response.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    return response.status(200).json(data);
  } catch {
    return response.status(200).json({ status: "error", rating: null, count: 0, reviews: [], fetchedAt: null });
  }
}
