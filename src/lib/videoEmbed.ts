export type VideoProvider = "youtube" | "vimeo" | "bunny" | "direct";

export interface ParsedVideoEmbed {
  provider: VideoProvider;
  embedUrl: string;
}

/**
 * Converts YouTube (including Unlisted), Vimeo (including Private hash URLs),
 * and Bunny Stream (`iframe.mediadelivery.net`) links into clean iframe embed URLs.
 */
export function parseVideoEmbed(rawUrl?: string): ParsedVideoEmbed | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  const trimmed = rawUrl.trim();

  // 1. Bunny Stream (iframe.mediadelivery.net/embed/{lib}/{id} or /play/{lib}/{id})
  const bunnyMatch = trimmed.match(
    /^https?:\/\/iframe\.mediadelivery\.net\/(?:embed|play)\/([0-9]+)\/([a-zA-Z0-9-]+)/i
  );
  if (bunnyMatch) {
    return {
      provider: "bunny",
      embedUrl: `https://iframe.mediadelivery.net/embed/${bunnyMatch[1]}/${bunnyMatch[2]}?autoplay=false&preload=true`,
    };
  }

  // 2. YouTube (watch?v=, youtu.be/, shorts/, embed/)
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i
  );
  if (ytMatch) {
    return {
      provider: "youtube",
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`,
    };
  }

  // 3. Vimeo (Public & Private with hash: vimeo.com/123456789/abcdef OR player.vimeo.com/video/123456789?h=abcdef)
  const vimeoPlayerMatch = trimmed.match(
    /^https?:\/\/player\.vimeo\.com\/video\/(\d+)(?:\?([^#]+))?/i
  );
  if (vimeoPlayerMatch) {
    const query = vimeoPlayerMatch[2] ? `?${vimeoPlayerMatch[2]}` : "";
    return {
      provider: "vimeo",
      embedUrl: `https://player.vimeo.com/video/${vimeoPlayerMatch[1]}${query}`,
    };
  }

  const vimeoMatch = trimmed.match(
    /vimeo\.com\/(?:manage\/videos\/|channels\/[^/]+\/|groups\/[^/]+\/videos\/)?(\d+)(?:\/([a-zA-Z0-9]+))?/i
  );
  if (vimeoMatch) {
    const id = vimeoMatch[1];
    const privateHash = vimeoMatch[2];
    return {
      provider: "vimeo",
      embedUrl: privateHash
        ? `https://player.vimeo.com/video/${id}?h=${privateHash}`
        : `https://player.vimeo.com/video/${id}`,
    };
  }

  // 4. Direct MP4/WebM fallback
  return {
    provider: "direct",
    embedUrl: trimmed,
  };
}
