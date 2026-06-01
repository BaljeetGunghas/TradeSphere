import { z } from 'zod';

export const UploadDocumentSchema = z.object({
  relatedEntity: z.string().optional(),
});

export const UploadImageSchema = z.object({
  resize: z.string().optional(),
});

export const UploadCertificateSchema = z.object({
  certificateData: z.string().optional(),
});

export const UploadLearningAssetSchema = z.object({
  assetMetadata: z.string().optional(),
});

export const UploadReportSchema = z.object({
  reportData: z.string().optional(),
});

export const ShareWithUsersSchema = z.object({
  userIds: z.array(z.string().min(1)).min(1, 'At least one user ID is required'),
});

export function validateUploadDocument(data: any) {
  return UploadDocumentSchema.safeParse(data);
}

export function validateUploadImage(data: any) {
  return UploadImageSchema.safeParse(data);
}

export function validateUploadCertificate(data: any) {
  return UploadCertificateSchema.safeParse(data);
}

export function validateUploadLearningAsset(data: any) {
  return UploadLearningAssetSchema.safeParse(data);
}

export function validateUploadReport(data: any) {
  return UploadReportSchema.safeParse(data);
}

export function validateShareWithUsers(data: any) {
  return ShareWithUsersSchema.safeParse(data);
}
