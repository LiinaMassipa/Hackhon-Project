import { useState } from "react";
import { getAssetUrl } from "../api/assets";

function initialsOf(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0].slice(0, 2);
  return letters.toUpperCase();
}

// Round profile photo with the person's initials as a fallback (no photo, or it fails to load).
export default function Avatar({ avatar, name, size = 48 }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const url = getAssetUrl(avatar);
  const showImage = url && failedUrl !== url;

  return (
    <span
      className="sg-avatar"
      style={{ width: size, height: size, fontSize: Math.max(12, Math.round(size * 0.38)) }}
      aria-hidden="true"
    >
      {showImage ? <img src={url} alt="" onError={() => setFailedUrl(url)} /> : initialsOf(name)}
    </span>
  );
}
