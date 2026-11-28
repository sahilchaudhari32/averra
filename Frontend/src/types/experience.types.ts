export interface ExperienceMedia {
  id?: string;
  imageUrl?: string;
  url?: string;
  imageTitle?: string;
  caption?: string;
  photographerName?: string;
  photographer?: string;
  copyrightOwner?: string;
  attribution?: string;
  license?: string;
  source?: string;
  isDemo?: boolean;
}

export interface Experience {
  _id: string;
  externalId?: string;
  hostId: string | any;
  title: string;
  summary: string;
  description: string;
  category: string;
  experienceType?: string;
  tags: string[];
  city: string;
  destinationId?: string;
  destinationName?: string;
  locationId?: string;
  neighbourhood: string;
  approximateAddress: string;
  meetingPoint?: string;
  price: number;
  currency: string;
  priceUnit?: string;
  durationMinutes: number;
  minGroupSize: number;
  maxGroupSize: number;
  images: string[];
  media?: ExperienceMedia[];
  mediaIds?: string[];
  inclusions: string[];
  exclusions?: string[];
  requirements: string[];
  accessibility?: string;
  safetyInformation?: string;
  status: string;
  rejectionReason: string;
  ratingAverage: number;
  ratingCount: number;
  source?: string;
  isDemo?: boolean;
  host?: {
    _id: string;
    name: string;
    bio?: string;
    avatarUrl?: string;
    providerType?: string;
    languages?: string[];
    phonePublic?: string;
    whatsappPublic?: string;
    emailPublic?: string;
    consentToPublishContact?: boolean;
    verificationStatus?: string;
    homeCity?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ExperienceListResponse {
  experiences: Experience[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ExperienceFilters {
  q?: string;
  city?: string;
  destinationId?: string;
  locationId?: string;
  category?: string;
  priceMin?: number;
  priceMax?: number;
  durationMin?: number;
  durationMax?: number;
  page?: number;
  limit?: number;
  sort?: string;
  isDemo?: boolean | string;
}

export interface CreateExperienceData {
  title: string;
  summary?: string;
  description: string;
  category: string;
  tags?: string[];
  city: string;
  destinationId?: string;
  destinationName?: string;
  locationId?: string;
  neighbourhood?: string;
  approximateAddress?: string;
  meetingPoint?: string;
  price: number;
  currency?: string;
  priceUnit?: string;
  durationMinutes: number;
  minGroupSize?: number;
  maxGroupSize?: number;
  images?: string[];
  media?: ExperienceMedia[];
  inclusions?: string[];
  exclusions?: string[];
  requirements?: string[];
  accessibility?: string;
  safetyInformation?: string;
}

export type UpdateExperienceData = Partial<CreateExperienceData> & {
  status?: string;
};
