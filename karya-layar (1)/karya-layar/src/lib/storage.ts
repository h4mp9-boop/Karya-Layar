export const MEDIA_BUCKET = "product-media"; // public: thumbnails, previews, video, preview PDF
export const FILES_BUCKET = "product-files"; // PRIVATE: paid template files

export const mediaUrl = (path: string | null | undefined) =>
  path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${MEDIA_BUCKET}/${path}` : null;

export const ALLOWED_FILE_EXT = ["zip", "pdf", "fig", "docx", "pptx", "psd", "ai", "xd", "sketch", "txt", "md"];
export const ALLOWED_IMAGE_EXT = ["jpg", "jpeg", "png", "webp", "avif"];
export const ALLOWED_VIDEO_EXT = ["mp4", "webm"];
export const extOf = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";
export const safeName = (name: string) => name.replace(/[^a-zA-Z0-9._-]+/g, "_");
