import User from "../models/user.model.js";
import { CATEGORY_MAP, COUNTRY_IMAGES, INSIDER_AVATARS } from "./seed.data.js";

export const buildDestinationOps = (rawDestinations) =>
  rawDestinations.map((d) => ({
    updateOne: {
      filter: { id: d.id },
      update: {
        $setOnInsert: {
          id: d.id,
          name: d.name,
          locationId: d.locationId || "",
          countryCode: d.countryCode || "",
          countryName: d.countryName || "",
          shortDescription: d.shortDescription || "",
          fullDescription: d.fullDescription || "",
          heroImage: d.heroImage || "",
          bestTimeToVisit: d.bestTimeToVisit || "Year-round",
          featured: Boolean(d.featured),
          source: d.source || "AVERRA Verified Heritage Team",
          isDemo: Boolean(d.isDemo),
        },
      },
      upsert: true,
    },
  }));

export const syncTouristsAndBuildMap = async () => {
  await User.updateMany({ role: "insider" }, { $set: { role: "tourist" } });
  const tourists = await User.find({ role: "tourist" }).sort({ createdAt: 1 });
  const userByName = new Map();

  for (let i = 0; i < tourists.length; i++) {
    const u = tourists[i];
    let changed = false;
    if (!u.avatarUrl) {
      u.avatarUrl = INSIDER_AVATARS[i % INSIDER_AVATARS.length];
      changed = true;
    }
    if (!u.username) {
      u.username = u.name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 20);
      changed = true;
    }
    if (changed) await u.save();
    userByName.set(u.name.toLowerCase(), u);
  }
  return { tourists, userByName };
};

export const buildExperiencePosts = ({
  rawExperiences, existingTitles, locByName, dbLocByName, destBySlug, destByName, userByName, fallbackAuthor,
}) => {
  const posts = [];
  const seenCities = new Map();

  for (let i = 0; i < rawExperiences.length && posts.length < 100; i++) {
    const exp = rawExperiences[i];
    if (!exp.title || existingTitles.has(exp.title.toLowerCase())) continue;

    const cityKey = (exp.city || "India").toLowerCase();
    const cityCount = seenCities.get(cityKey) || 0;
    if (cityCount >= 6) continue;
    seenCities.set(cityKey, cityCount + 1);

    const locData = locByName.get(cityKey);
    const dbLoc = dbLocByName.get(cityKey);
    const dest = destBySlug.get((exp.destinationId || "").toLowerCase()) || destByName.get(cityKey);
    const author = userByName.get((exp.hostName || "").toLowerCase()) || fallbackAuthor;
    const baseLat = locData?.latitude ?? 23.0225;
    const baseLng = locData?.longitude ?? 72.5714;

    const imageList = [];
    if (exp.imageUrl) imageList.push({ url: exp.imageUrl, thumbnailUrl: exp.imageUrl, order: 0 });
    if (Array.isArray(exp.images)) {
      exp.images.forEach((url, idx) => {
        if (url && url !== exp.imageUrl) imageList.push({ url, thumbnailUrl: url, order: idx + 1 });
      });
    }
    if (imageList.length === 0 && dest?.heroImage) {
      imageList.push({ url: dest.heroImage, thumbnailUrl: dest.heroImage, order: 0 });
    }

    const mappedCategory = CATEGORY_MAP[exp.category] || "Cultural";
    const isHiddenGem = i % 3 === 0;

    posts.push({
      authorId: author._id,
      title: exp.title,
      caption: exp.description || exp.shortDescription || "",
      destinationId: dest?._id || null,
      destinationName: dest?.name || exp.city || "",
      countryName: dest?.countryName || "India",
      countryCode: dest?.countryCode || "IN",
      isHiddenGem,
      locationId: dbLoc?._id || null,
      locationName: exp.neighbourhood ? `${exp.neighbourhood}, ${exp.city}` : `${exp.city || "India"}`,
      coordinates: {
        type: "Point",
        coordinates: [Number((baseLng + ((i % 5) - 2) * 0.004).toFixed(5)), Number((baseLat + ((i % 7) - 3) * 0.004).toFixed(5))],
      },
      locationPrivacy: "public_exact",
      category: mappedCategory,
      images: imageList,
      hashtags: [cityKey.replace(/[^a-z0-9]/g, ""), mappedCategory.toLowerCase(), isHiddenGem ? "hiddengem" : "averra", "india"],
      travelInfo: {
        bestTimeToVisit: dest?.bestTimeToVisit || "October to March",
        estimatedDuration: exp.durationMinutes ? `${Math.round(exp.durationMinutes / 60)} hours` : "3 hours",
        difficulty: "Easy",
        entryFee: exp.price?.amount ? `INR ${exp.price.amount}` : "Free / Local entry",
        accessibility: exp.accessibility || "",
        safetyInformation: exp.safetyInformation || "",
      },
      included: Array.isArray(exp.inclusions) ? exp.inclusions.slice(0, 5) : [],
      notIncluded: Array.isArray(exp.exclusions) ? exp.exclusions.slice(0, 4) : [],
      safetyDetails: exp.safetyInformation ? [exp.safetyInformation, "Carry water and wear comfortable walking shoes"] : ["Verified by AVERRA safety protocols"],
      ratingAverage: typeof exp.ratingAverage === "number" ? exp.ratingAverage : 4.8,
      reviewCount: typeof exp.ratingCount === "number" ? exp.ratingCount : 24,
      status: "published",
      isDraft: false,
      likeCount: 15 + ((i * 7) % 120),
      commentCount: 2 + (i % 12),
      saveCount: 8 + ((i * 5) % 85),
      moderationStatus: "approved",
      isDemo: true,
    });
    existingTitles.add(exp.title.toLowerCase());
  }
  return posts;
};

export const buildInternationalPosts = ({ rawDestinations, existingTitles, destBySlug, tourists, fallbackAuthor }) => {
  const posts = [];
  for (const [countryName, fallbackImgs] of Object.entries(COUNTRY_IMAGES)) {
    const countryDests = rawDestinations.filter((d) => d.countryName === countryName).slice(0, 4);
    countryDests.forEach((d, idx) => {
      const title = `${d.name}: Beyond the Ordinary Local Trail`;
      if (existingTitles.has(title.toLowerCase())) return;
      const destDoc = destBySlug.get(d.id.toLowerCase());
      const author = tourists[idx % tourists.length] || fallbackAuthor;
      const isHiddenGem = idx % 2 === 0;
      const imgUrl = d.heroImage || fallbackImgs[idx % fallbackImgs.length];

      posts.push({
        authorId: author._id,
        title,
        caption: d.fullDescription || d.shortDescription || `Discover the authentic heritage, neighborhoods, and hidden corners of ${d.name}, ${d.countryName}.`,
        destinationId: destDoc?._id || null,
        destinationName: d.name,
        countryName: d.countryName,
        countryCode: d.countryCode || "",
        isHiddenGem,
        locationName: `${d.name}, ${d.countryName}`,
        coordinates: { type: "Point", coordinates: [typeof d.longitude === "number" ? d.longitude : 0, typeof d.latitude === "number" ? d.latitude : 0] },
        locationPrivacy: "public_approximate",
        category: idx % 2 === 0 ? "Cultural" : "Nature",
        images: [{ url: imgUrl, thumbnailUrl: imgUrl, order: 0 }],
        hashtags: [d.name.toLowerCase().replace(/[^a-z0-9]/g, ""), d.countryName.toLowerCase().replace(/[^a-z0-9]/g, ""), isHiddenGem ? "hiddengem" : "explore"],
        travelInfo: { bestTimeToVisit: d.bestTimeToVisit || "Spring & Autumn", estimatedDuration: "Half day", difficulty: "Easy", entryFee: "Varies by site" },
        included: ["Curated neighborhood route", "Local traveler tips", "Photo spots guide"],
        notIncluded: ["Personal meals & transport"],
        safetyDetails: ["Respect local customs and heritage zones", "Follow local guidance"],
        ratingAverage: Number((4.7 + (idx % 3) * 0.1).toFixed(1)),
        reviewCount: 18 + idx * 9,
        status: "published",
        isDraft: false,
        likeCount: 25 + idx * 14,
        commentCount: 3 + idx * 2,
        saveCount: 12 + idx * 8,
        moderationStatus: "approved",
        isDemo: true,
      });
      existingTitles.add(title.toLowerCase());
    });
  }
  return posts;
};
