export type ThemeMode = 'daylight' | 'nocturne';

export type PlateLayout = 'solo' | 'diptych';

export type CriticQuadrant =
  | 'signature_collector'
  | 'sleeper_anchor'
  | 'pacing_bridge'
  | 'cull_candidate';

export interface ExifData {
  camera?: string;
  lens?: string;
  focalLength?: string;
  aperture?: string;
  shutterSpeed?: string;
  iso?: string;
  capturedAt?: string;
}

export interface CriticDossier {
  visualScore: number; // 0-100
  commercialScore: number; // 0-100
  quadrant: CriticQuadrant;
  recommendedScale: 'Intimate Study (16×20″)' | 'Gallery Standard (24×36″)' | 'Architectural Statement (40×60″)';
  atmosphereAffinity: ThemeMode;
  buyerArchetype: 'Private Monograph Collector' | 'Architectural & Interior Specifier' | 'Corporate / Hospitality Curator';
  recommendedEdition: string;
  critiqueSummary: string;
  commercialNotes: string;
  suggestedTitle?: string;
  suggestedCaption?: string;
  diptychPartnerId?: string;
  evaluatedAt: string;
}

export interface PhotoPlate {
  id: string;
  title: string;
  caption: string;
  plateNumber: number;
  order: number;
  visible: boolean;
  width: number;
  height: number;
  aspectRatio: number;
  srcSm: string;
  srcMd: string;
  srcLg: string;
  series?: string;
  layout?: PlateLayout;
  exif: ExifData;
  criticDossier?: CriticDossier;
  updatedAt?: unknown;
}

export interface GalleryManifest {
  siteTitle: string;
  subtitle: string;
  artistStatement: string;
  defaultTheme: ThemeMode;
  lightroomShareUrl?: string;
  isClosed: boolean;
  closedTitle?: string;
  closedMessage?: string;
  plates: PhotoPlate[];
  plateCount: number;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface GalleryPublicStatus {
  siteTitle: string;
  subtitle?: string;
  defaultTheme: ThemeMode;
  isClosed: boolean;
  closedTitle: string;
  closedMessage: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface GalleryAccessControl {
  isClosed: boolean;
  whitelistedEmails: string[];
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface TelemetryPhotoEvent {
  photoId: string;
  plateNumber: number;
  galleryDwellMs: number;
  lightboxDwellMs: number;
  lightboxOpens: number;
  zoomCount: number;
  maxZoomLevel: number;
  inquireClicks: number;
}

export interface TelemetrySessionBatch {
  sessionId: string;
  batchId: string;
  createdAt: string | unknown;
  deviceCategory: 'desktop' | 'tablet' | 'mobile';
  themeMode: ThemeMode;
  viewportWidth: number;
  viewportHeight: number;
  referrerHost: string;
  vipTag?: string;
  guestEmail?: string;
  totalDurationMs: number;
  photoCount: number;
  events: TelemetryPhotoEvent[];
}

export interface CollectorSignup {
  signupId: string;
  email: string;
  note?: string;
  plateId?: string;
  vipTag?: string;
  createdAt: string | unknown;
}

export interface CriticWeeklyReport {
  id: string;
  generatedAt: string;
  subject: string;
  recipientEmail: string;
  cohesionScore: number;
  summaryMarkdown: string;
  topCollectorPlates: Array<{
    photoId: string;
    plateNumber: number;
    title: string;
    quadrant: CriticQuadrant;
    avgDwellSec: number;
    maxZoom: number;
    inquireClicks: number;
  }>;
  sequenceRecommendations: string[];
}
