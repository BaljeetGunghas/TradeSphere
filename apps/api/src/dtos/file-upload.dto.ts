export class FileUploadDTO {
  id!: string;
  userId!: string;
  fileName!: string;
  originalFileName!: string;
  mimeType!: string;
  size!: number;
  category!: string;
  status!: string;
  createdAt!: Date;
}

export class FileDetailDTO extends FileUploadDTO {
  storageKey!: string;
  storagePath!: string;
  storageProvider!: string;
  metadata?: any;
  permissions?: {
    isPublic: boolean;
    visibleTo?: string[];
  };
  signedUrl?: {
    url: string;
    expiresAt: Date;
  };
}

export class UploadDocumentRequestDTO {
  relatedEntity?: any;
}

export class UploadImageRequestDTO {
  resize?: {
    width: number;
    height: number;
  };
}

export class UploadCertificateRequestDTO {
  certificateData?: any;
}

export class UploadLearningAssetRequestDTO {
  assetMetadata?: any;
}

export class UploadReportRequestDTO {
  reportData?: any;
}

export class FileListResponseDTO {
  files!: FileUploadDTO[];
  total!: number;
  page!: number;
  limit!: number;
  totalPages!: number;
}

export class FileStatisticsDTO {
  total!: number;
  totalSize!: number;
  byCategory?: Record<string, number>;
  byStatus?: Record<string, number>;
}

export class SignedUrlResponseDTO {
  signedUrl!: string;
  expiresAt!: Date;
}

export class ShareWithUsersRequestDTO {
  userIds!: string[];
}
