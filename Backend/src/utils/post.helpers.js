export const ALLOWED_POST_UPDATE_FIELDS = [
  "title", "caption", "category", "locationPrivacy", "travelInfo", "status", "images", "hashtags", "mentions",
];

export const normalizeCoordinates = (coordinates) => {
  if (!coordinates) return null;
  if (typeof coordinates.latitude === "number" && typeof coordinates.longitude === "number") {
    return { type: "Point", coordinates: [coordinates.longitude, coordinates.latitude] };
  }
  if (Array.isArray(coordinates.coordinates) && coordinates.coordinates.length === 2) {
    return { type: "Point", coordinates: [Number(coordinates.coordinates[0]), Number(coordinates.coordinates[1])] };
  }
  return null;
};

export const buildPostFilter = ({ category, authorId, country, isHiddenGem, status = "published", moderationStatus }) => {
  const filter = {
    status,
    moderationStatus: moderationStatus || { $ne: "rejected" },
  };
  if (category) filter.category = category;
  if (authorId) filter.authorId = authorId;
  if (isHiddenGem !== undefined) filter.isHiddenGem = Boolean(isHiddenGem === "true" || isHiddenGem === true);
  if (country) {
    const regex = new RegExp(country, "i");
    filter.$or = [{ countryName: regex }, { countryCode: regex }, { destinationName: regex }, { locationName: regex }];
  }
  return filter;
};

export const calcDistanceKm = (lat1, lon1, lat2, lon2) => {
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(6371 * c * 10) / 10;
};
