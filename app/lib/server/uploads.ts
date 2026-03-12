import { getSupabaseAdmin } from "@/app/lib/supabase/admin";

const sanitizeSegment = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

const getExtension = (filename: string) => {
  const lastSegment = filename.split(".").pop();
  return lastSegment && lastSegment !== filename ? lastSegment.toLowerCase() : "";
};

export const createSlug = (value: string) => {
  const slug = sanitizeSegment(value);
  return slug || "dermatologist";
};

export const uploadPublicFile = async ({
  bucket,
  file,
  folder,
  filenamePrefix,
}: {
  bucket: "dermatologist-assets" | "treatment-documents";
  file: File;
  folder: string;
  filenamePrefix: string;
}) => {
  const supabaseAdmin = getSupabaseAdmin();
  const extension = getExtension(file.name);
  const safeFolder = sanitizeSegment(folder);
  const safePrefix = sanitizeSegment(filenamePrefix);
  const filePath = `${safeFolder}/${safePrefix}-${Date.now()}${extension ? `.${extension}` : ""}`;
  const arrayBuffer = await file.arrayBuffer();

  const { error } = await supabaseAdmin.storage.from(bucket).upload(filePath, arrayBuffer, {
    cacheControl: "3600",
    contentType: file.type || undefined,
    upsert: false,
  });

  if (error) {
    throw error;
  }

  const {
    data: { publicUrl },
  } = supabaseAdmin.storage.from(bucket).getPublicUrl(filePath);

  return publicUrl;
};
