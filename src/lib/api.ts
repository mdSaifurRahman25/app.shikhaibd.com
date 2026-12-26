import type { ApiResponse } from "@/types/common.types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(message: string, statusCode: number, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

export async function apiRequest<T = unknown>(
  path: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const { body, headers, ...rest } = options;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(headers || {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const payload = (await response.json().catch(() => ({
    success: false,
    message: "Invalid server response",
  }))) as ApiResponse<T>;

  if (!response.ok || !payload.success) {
    throw new ApiClientError(
      payload.message || `Request failed with status ${response.status}`,
      response.status,
      payload.details
    );
  }

  return payload;
}

export interface UploadedImageResponse {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

export async function uploadImageFile(
  file: File,
  folder: "thumbnails" | "avatars" | "academies" | "general" = "general"
): Promise<UploadedImageResponse> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  const response = await fetch(`${API_BASE_URL}/uploads/image`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const payload = (await response.json().catch(() => ({
    success: false,
    message: "Image upload failed",
  }))) as ApiResponse<UploadedImageResponse>;

  if (!response.ok || !payload.success || !payload.data) {
    throw new ApiClientError(
      payload.message || `Upload failed with status ${response.status}`,
      response.status,
      payload.details
    );
  }

  return payload.data;
}

export interface UploadedVideoResponse {
  videoId: string;
  embedUrl: string;
}

export async function uploadVideoFile(
  file: File,
  title?: string
): Promise<UploadedVideoResponse> {
  const formData = new FormData();
  formData.append("file", file);
  if (title) formData.append("title", title);

  const response = await fetch(`${API_BASE_URL}/uploads/video`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const payload = (await response.json().catch(() => ({
    success: false,
    message: "Video upload failed",
  }))) as ApiResponse<UploadedVideoResponse>;

  if (!response.ok || !payload.success || !payload.data) {
    throw new ApiClientError(
      payload.message || `Video upload failed with status ${response.status}`,
      response.status,
      payload.details
    );
  }

  return payload.data;
}

export interface UploadedDocumentResponse {
  url: string;
  publicId: string;
  bytes: number;
  originalName: string;
}

export async function uploadDocumentFile(
  file: File
): Promise<UploadedDocumentResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/uploads/document`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const payload = (await response.json().catch(() => ({
    success: false,
    message: "Resource upload failed",
  }))) as ApiResponse<UploadedDocumentResponse>;

  if (!response.ok || !payload.success || !payload.data) {
    throw new ApiClientError(
      payload.message || `Resource upload failed with status ${response.status}`,
      response.status,
      payload.details
    );
  }

  return payload.data;
}

export async function uploadCmsMediaFile(
  file: File
): Promise<{ filename: string; url: string; size: number; mimeType: string }> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/cms/manage/media`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const payload = (await response.json().catch(() => ({
    success: false,
    message: "Media upload failed",
  }))) as ApiResponse<{
    filename: string;
    url: string;
    size: number;
    mimeType: string;
  }>;

  if (!response.ok || !payload.success || !payload.data) {
    throw new ApiClientError(
      payload.message || `Media upload failed with status ${response.status}`,
      response.status,
      payload.details
    );
  }

  return payload.data;
}

export const api = {
  get: <T = unknown>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "GET" }),
  post: <T = unknown>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "POST", body }),
  patch: <T = unknown>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "PATCH", body }),
  delete: <T = unknown>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "DELETE" }),
  uploadImage: uploadImageFile,
  uploadCmsMedia: uploadCmsMediaFile,
  uploadVideo: uploadVideoFile,
  uploadDocument: uploadDocumentFile,
};
