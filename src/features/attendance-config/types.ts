export interface AttendanceGlobalConfig {
  faceSimilarityThreshold: number | null;
  bleRssiThreshold: number | null;
  bleMinScanCount: number;
  bleScanDurationSeconds: number;
  maxAttemptSeconds: number;
  faceChallengeTtlSeconds: number;
  bleTokenTtlSeconds: number;
  bleTokenRotateSeconds: number;
  faceCapturesPerRound: number;
  faceAutomaticRounds: number;
  faceAutoCaptureCount: number | null;
  faceManualMaxAttempts: number | null;
  faceRetentionDays: number;
  faceLivenessEnabled: boolean;
  faceChallengeEnabled: boolean;
  faceEvidenceCloudinaryEnabled: boolean;
}

export interface AdminAttendanceConfigResponse {
  config: AttendanceGlobalConfig;
  defaults: AttendanceGlobalConfig;
  updatedAt: string | null;
  updatedById: number | null;
}
