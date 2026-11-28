export const buildLocationData = (input) => {
  const {
    submittedBy, name, country, stateRegion, latitude, longitude, category, description,
    images = [], bestTimeToVisit, estimatedDuration, travelDifficulty, entryFee, parking,
    transportation, accessibility, facilities, safetyInformation, environmentalGuidelines,
    locationPrivacy = "public_exact",
  } = input;

  const coordinatesPrivacy = locationPrivacy === "private" ? "private" : locationPrivacy;
  const locationData = {
    id: `loc_${Date.now()}`,
    name,
    countryName: country,
    countryCode: "",
    admin1Code: stateRegion || "",
    latitude: latitude || null,
    longitude: longitude || null,
    category: category || "",
    description: description || "",
    isUserSubmitted: true,
    submittedBy: submittedBy || null,
    verificationStatus: "pending",
    coordinatesPrivacy,
    images: images || [],
    bestTimeToVisit: bestTimeToVisit || "",
    estimatedDuration: estimatedDuration || "",
    difficulty: travelDifficulty || "",
    entryFee: entryFee || "",
    parking: parking || "",
    transportation: transportation || "",
    accessibility: accessibility || "",
    facilities: facilities || "",
    safetyInformation: safetyInformation || "",
    environmentalGuidelines: environmentalGuidelines || "",
  };

  if (latitude && longitude) {
    locationData.coordinates = { type: "Point", coordinates: [longitude, latitude] };
    if (coordinatesPrivacy === "public_approximate") {
      locationData.approximateCoordinates = {
        latitude: latitude + (Math.random() - 0.5) * 0.01,
        longitude: longitude + (Math.random() - 0.5) * 0.01,
      };
    }
  }
  return locationData;
};

export const mapDestinationFallback = (dest) => ({
  _id: dest._id,
  id: dest.id,
  name: dest.name,
  countryName: dest.countryName,
  countryCode: dest.countryCode,
  admin1Code: dest.state || "",
  latitude: dest.latitude ?? null,
  longitude: dest.longitude ?? null,
  category: "Destination",
  description: dest.fullDescription || dest.shortDescription || "",
  isUserSubmitted: false,
  verificationStatus: "verified",
  coordinatesPrivacy: "public_exact",
  images: dest.heroImage ? [{ url: dest.heroImage, publicId: "", caption: dest.name }] : [],
  bestTimeToVisit: dest.bestTimeToVisit || "",
  destinationSlug: dest.id,
});

export const maskLocationCoordinates = (location, viewerId) => {
  if (!viewerId || !location.submittedBy || location.submittedBy._id.toString() === viewerId.toString()) {
    return location;
  }
  if (location.coordinatesPrivacy === "private" || location.coordinatesPrivacy === "restricted") {
    location.coordinates = undefined;
    location.latitude = null;
    location.longitude = null;
  } else if (location.coordinatesPrivacy === "public_approximate" && location.approximateCoordinates) {
    location.latitude = location.approximateCoordinates.latitude;
    location.longitude = location.approximateCoordinates.longitude;
    location.coordinates = undefined;
  }
  return location;
};
