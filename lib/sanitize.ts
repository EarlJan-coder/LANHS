import sanitizeHtml from "sanitize-html";

/**
 * Sanitize HTML content by stripping all tags and attributes.
 * This is used for plain text fields to prevent XSS.
 */
export function sanitize(text: string): string {
  if (!text) return "";
  return sanitizeHtml(text, {
    allowedTags: [],
    allowedAttributes: {},
  });
}
