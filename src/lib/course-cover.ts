/**
 * Resolves a rich first-party visual cover for any course.
 * Replaces empty or plain `placehold.co` dummy URLs with bespoke illustrated covers.
 */
export function resolveCourseCover(course: {
  title?: string;
  category?: string;
  thumbnail?: string;
}): string {
  const thumb = (course.thumbnail || "").trim();
  const isDummy =
    !thumb ||
    thumb.includes("placehold.co") ||
    thumb.includes("via.placeholder.com");

  if (!isDummy) return thumb;

  const haystack = `${course.title || ""} ${course.category || ""}`.toLowerCase();
  if (haystack.includes("physics") || haystack.includes("ict")) {
    return "/media/courses/physics-cover.svg";
  }
  if (haystack.includes("math") || haystack.includes("buet") || haystack.includes("calculus")) {
    return "/media/courses/math-cover.svg";
  }
  if (haystack.includes("chem") || haystack.includes("bio") || haystack.includes("science")) {
    return "/media/courses/chemistry-cover.svg";
  }
  if (
    haystack.includes("english") ||
    haystack.includes("language") ||
    haystack.includes("spoken") ||
    haystack.includes("writing")
  ) {
    return "/media/courses/english-cover.svg";
  }
  return "/media/courses/general-cover.svg";
}
