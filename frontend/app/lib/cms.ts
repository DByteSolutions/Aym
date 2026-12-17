import { api } from "./roleAuth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export type CmsStatus = "draft" | "published" | "archived";

export interface CmsDocument {
  _id?: string;
  key: string;
  title?: string;
  draft?: any;
  published?: any;
  draftVersion?: number;
  publishedVersion?: number;
  publishedAt?: string | null;
  archived?: boolean;
  updatedAt?: string;
}

export interface CmsRevision {
  _id: string;
  docKey: string;
  version: number;
  action: "draft" | "publish" | "restore" | "archive";
  snapshot: any;
  summary?: string;
  createdAt: string;
  createdBy?: { name?: string; email?: string } | null;
}

/* ---------- public fetchers (published content only) ---------- */

async function getPublic<T>(path: string): Promise<T | null> {
  try {
    const res = await api<{ data: T }>(path);
    return res.ok ? res.data.data ?? null : null;
  } catch {
    return null;
  }
}

export const getPublishedPage = (slug: string) =>
  getPublic<any>(`/content/page/${slug}`);

export const getPublishedDoc = (key: string) =>
  getPublic<any>(`/content/doc/${encodeURIComponent(key)}`);

export const getBanners = (placement?: string) =>
  getPublic<any[]>(`/content/banners${placement ? `?placement=${encodeURIComponent(placement)}` : ""}`);

export const getPublishedTestimonials = () =>
  getPublic<any[]>("/content/testimonials");

export const getPublishedFaqs = (page?: string) =>
  getPublic<any[]>(`/content/faqs${page ? `?page=${encodeURIComponent(page)}` : ""}`);

/* ---------- admin helpers ---------- */

export const cmsListDocuments = () =>
  api<{ data: Omit<CmsDocument, "draft" | "published">[] }>("/admin/cms/documents");

export const cmsGetDocument = (key: string) =>
  api<{ data: CmsDocument }>(`/admin/cms/documents/${encodeURIComponent(key)}`);

export const cmsSaveDraft = (key: string, data: any, title = "") =>
  api<{ data: CmsDocument }>(`/admin/cms/documents/${encodeURIComponent(key)}`, {
    method: "PUT",
    body: { data, title },
  });

export const cmsPublish = (key: string) =>
  api<{ data: CmsDocument }>(`/admin/cms/documents/${encodeURIComponent(key)}/publish`, {
    method: "POST",
  });

export const cmsArchive = (key: string) =>
  api<{ data: CmsDocument }>(`/admin/cms/documents/${encodeURIComponent(key)}/archive`, {
    method: "POST",
  });

export const cmsRevisions = (key: string) =>
  api<{ data: CmsRevision[] }>(`/admin/cms/documents/${encodeURIComponent(key)}/revisions`);

export const cmsRestore = (key: string, version: number) =>
  api<{ data: CmsDocument }>(`/admin/cms/documents/${encodeURIComponent(key)}/restore`, {
    method: "POST",
    body: { version },
  });

export const cmsOverview = () =>
  api<{ data: any }>("/admin/cms/overview");

/* ---------- media ---------- */

export interface MediaAsset {
  _id: string;
  key: string;
  url: string;
  filename: string;
  mimeType: string;
  size: number;
  kind: "image" | "video" | "document";
  alt?: string;
  folder?: string;
  width?: number | null;
  height?: number | null;
  status: string;
  createdAt: string;
}

export const cmsListMedia = (params: Record<string, string> = {}) => {
  const qs = new URLSearchParams(params).toString();
  return api<{ data: MediaAsset[] }>(`/admin/cms/media${qs ? `?${qs}` : ""}`);
};

export const cmsRegisterMedia = (body: Partial<MediaAsset>) =>
  api<{ data: MediaAsset }>("/admin/cms/media", { method: "POST", body });

export const cmsUpdateMedia = (id: string, body: Partial<MediaAsset>) =>
  api<{ data: MediaAsset }>(`/admin/cms/media/${id}`, { method: "PATCH", body });

export const cmsDeleteMedia = (id: string) =>
  api<{ data: MediaAsset }>(`/admin/cms/media/${id}`, { method: "DELETE" });

export async function cmsUploadFile(file: File, kind: "image" | "video" = "image") {
  const formData = new FormData();
  formData.append(kind === "video" ? "video" : "image", file);
  const res = await fetch(`${API_URL}/admin/cms/media/upload-${kind}`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });
  return res.json();
}

/* ---------- banners / testimonials / faqs ---------- */

export const cmsListBanners = (params: Record<string, string> = {}) => {
  const qs = new URLSearchParams(params).toString();
  return api<{ data: any[] }>(`/admin/cms/banners${qs ? `?${qs}` : ""}`);
};
export const cmsCreateBanner = (body: any) =>
  api<{ data: any }>("/admin/cms/banners", { method: "POST", body });
export const cmsUpdateBanner = (id: string, body: any) =>
  api<{ data: any }>(`/admin/cms/banners/${id}`, { method: "PUT", body });
export const cmsDeleteBanner = (id: string) =>
  api<{ data: any }>(`/admin/cms/banners/${id}`, { method: "DELETE" });

export const cmsListTestimonials = () =>
  api<{ data: any[] }>("/admin/cms/testimonials");
export const cmsCreateTestimonial = (body: any) =>
  api<{ data: any }>("/admin/cms/testimonials", { method: "POST", body });
export const cmsUpdateTestimonial = (id: string, body: any) =>
  api<{ data: any }>(`/admin/cms/testimonials/${id}`, { method: "PUT", body });
export const cmsDeleteTestimonial = (id: string) =>
  api<{ data: any }>(`/admin/cms/testimonials/${id}`, { method: "DELETE" });

export const cmsListFaqs = (params: Record<string, string> = {}) => {
  const qs = new URLSearchParams(params).toString();
  return api<{ data: any[] }>(`/admin/cms/faqs${qs ? `?${qs}` : ""}`);
};
export const cmsCreateFaq = (body: any) =>
  api<{ data: any }>("/admin/cms/faqs", { method: "POST", body });
export const cmsUpdateFaq = (id: string, body: any) =>
  api<{ data: any }>(`/admin/cms/faqs/${id}`, { method: "PUT", body });
export const cmsDeleteFaq = (id: string) =>
  api<{ data: any }>(`/admin/cms/faqs/${id}`, { method: "DELETE" });

/* ---------- helpers ---------- */

// Deep-merge `over` onto `base`; arrays and scalars in `over` win.
export function mergeDeep<T>(base: T, over: any): T {
  if (over == null) return base;
  if (Array.isArray(over)) return over as T;
  if (typeof over !== "object" || Array.isArray(base) || typeof base !== "object" || base == null) {
    return over as T;
  }
  const out: any = { ...(base as object) };
  for (const k of Object.keys(over)) {
    out[k] = mergeDeep((base as any)[k], over[k]);
  }
  return out;
}

// Turn a stored media reference into a browser-usable URL.
export function mediaUrl(value?: string | null): string {
  if (!value) return "";
  if (/^https?:\/\//i.test(value) || value.startsWith("data:")) return value;
  if (value.startsWith("/uploads/")) {
    const origin = API_URL.replace(/\/api(\/v1)?\/?$/, "");
    return `${origin}${value}`;
  }
  return value;
}
