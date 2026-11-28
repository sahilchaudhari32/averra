export const ALLOWED_CATEGORIES = [
  "culture",
  "food",
  "adventure",
  "workshop",
  "neighbourhood",
  "wellness",
  "nightlife",
  "other",
  "culture-heritage",
  "food-drink",
  "nature-outdoors",
  "arts-crafts",
  "markets-shopping",
  "local-tours",
];

export const MEDIA_ITEM_SCHEMA = {
  id: String,
  imageUrl: String,
  imageTitle: String,
  photographerName: String,
  copyrightOwner: String,
  license: String,
  attribution: String,
  source: String,
  isDemo: Boolean,
};
