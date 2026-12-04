/**
 * Adds Cloudinary delivery transformations so product images are served in
 * modern formats (AVIF/WebP) at the size the layout actually needs.
 */
export const optimizeImage = (url?: string, width = 500): string => {
  if (!url) return "";

  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }

  return url.replace(
    "/upload/",
    `/upload/f_auto,q_auto,c_limit,w_${width}/`
  );
};
