import { isAuthorizedRefresh } from "../../server/reviews/authorize.js";
import { refreshReviews } from "../../server/reviews/service.js";

export default async function handler(request, response) {
  if (!isAuthorizedRefresh(request.headers)) return response.status(401).json({ error: "Unauthorized" });
  if (!["GET", "POST"].includes(request.method)) return response.status(405).json({ error: "Method not allowed" });
  try {
    const data = await refreshReviews();
    return response.status(200).json({ status: data.status, fetchedAt: data.fetchedAt || null });
  } catch {
    return response.status(502).json({ error: "Review refresh failed" });
  }
}
