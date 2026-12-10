export function userMessage(err) {
  if (!err) return "Something went wrong.";

  if (err.name === "ApiError") {
    const { source, status } = err;
    const sourceLabel = source === "youtube" ? "YouTube" : "game catalog";

    if (source === "youtube" && (status === 403 || status === 429)) {
      return "YouTube quota exceeded. Trailers will be back tomorrow.";
    }
    if (status === 429) return "Too many requests. Please slow down.";
    if (status === 401 || status === 403) return `${sourceLabel} refused the request. Check your API key.`;
    if (status === 404) return `${source === "rawg" ? "Game" : "Video"} not found.`;
    if (status >= 500) return `${sourceLabel} is having trouble. Try again in a bit.`;
    if (status) return `${sourceLabel} returned ${status}. Try again later.`;
    return `Network error talking to ${sourceLabel}. Check your connection.`;
  }

  if (err.message?.toLowerCase().includes("network")) {
    return "Network error. Check your connection.";
  }

  return err.message || "Something went wrong.";
}
