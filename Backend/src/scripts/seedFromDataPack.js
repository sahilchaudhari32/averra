import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import connectDB from "../config/db.js";
import Destination from "../models/destination.model.js";
import Location from "../models/location.model.js";
import Post from "../models/post.model.js";
import User from "../models/user.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "../../..");
const DATA_PACK_DIR = path.join(ROOT_DIR, "data_pack");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const INSIDER_AVATARS = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&q=80",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&q=80",
  "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&q=80",
  "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=300&q=80",
  "https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=300&q=80",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&q=80",
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&q=80",
];

const CATEGORY_MAP = {
  "culture-heritage": "Cultural",
  "food-drink": "Food",
  "nature-outdoors": "Nature",
  "arts-crafts": "Cultural",
  "markets-shopping": "Cultural",
  "local-tours": "Historical",
  adventure: "Adventure",
  wellness: "Spiritual",
};

function readJson(filename) {
  const fullPath = path.join(DATA_PACK_DIR, filename);
  return JSON.parse(fs.readFileSync(fullPath, "utf8"));
}

async function main() {
  await connectDB();

  console.log("Reading data_pack JSON files...");
  const destJson = readJson("destinations.json");
  const expJson = readJson("experiences.json");
  const locJson = readJson("locations.json");

  const rawDestinations = destJson.destinations || [];
  const rawExperiences = expJson.experiences || [];
  const rawLocations = locJson.locations || [];

  // 1. Upsert all destinations from data_pack (preserving existing)
  console.log(`Upserting ${rawDestinations.length} destinations...`);
  const destOps = rawDestinations.map((d) => ({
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
  if (destOps.length > 0) {
    const destRes = await Destination.bulkWrite(destOps, { ordered: false });
    console.log(
      `Destinations upserted: inserted=${destRes.upsertedCount}, matched=${destRes.matchedCount}`
    );
  }

  // Build destination lookup by id and name
  const allDests = await Destination.find().lean();
  const destBySlug = new Map();
  const destByName = new Map();
  for (const d of allDests) {
    if (d.id) destBySlug.set(d.id.toLowerCase(), d);
    if (d.name) destByName.set(d.name.toLowerCase(), d);
  }

  // Build location lookup by city name
  const locByName = new Map();
  for (const l of rawLocations) {
    if (l.name && typeof l.latitude === "number" && typeof l.longitude === "number") {
      locByName.set(l.name.toLowerCase(), l);
    }
  }
  const dbLocs = await Location.find().lean();
  const dbLocByName = new Map();
  for (const l of dbLocs) {
    if (l.name) dbLocByName.set(l.name.toLowerCase(), l);
  }

  // 2. Ensure insider users have avatars and usernames
  const insiders = await User.find({ role: "insider" }).sort({ createdAt: 1 });
  const userByName = new Map();
  for (let i = 0; i < insiders.length; i++) {
    const u = insiders[i];
    let changed = false;
    if (!u.avatarUrl) {
      u.avatarUrl = INSIDER_AVATARS[i % INSIDER_AVATARS.length];
      changed = true;
    }
    if (!u.username) {
      u.username = u.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "")
        .slice(0, 20);
      changed = true;
    }
    if (changed) {
      await u.save();
    }
    userByName.set(u.name.toLowerCase(), u);
  }
  const fallbackAuthor = insiders[0] || (await User.findOne());
  if (!fallbackAuthor) {
    throw new Error("No users found in DB to assign as post authors.");
  }

  // 3. Collect existing post titles to avoid duplicates
  const existingPosts = await Post.find().select("title").lean();
  const existingTitles = new Set(existingPosts.map((p) => p.title.toLowerCase()));

  const postsToInsert = [];

  // 4. Select ~100 diverse Indian experiences from data_pack/experiences.json
  const seenCities = new Map();
  for (let i = 0; i < rawExperiences.length && postsToInsert.length < 100; i++) {
    const exp = rawExperiences[i];
    if (!exp.title || existingTitles.has(exp.title.toLowerCase())) continue;

    const cityKey = (exp.city || "India").toLowerCase();
    const cityCount = seenCities.get(cityKey) || 0;
    if (cityCount >= 6) continue; // Keep variety across cities
    seenCities.set(cityKey, cityCount + 1);

    const locData = locByName.get(cityKey);
    const dbLoc = dbLocByName.get(cityKey);
    const dest = destBySlug.get((exp.destinationId || "").toLowerCase()) || destByName.get(cityKey);
    const author = userByName.get((exp.hostName || "").toLowerCase()) || fallbackAuthor;

    // Slight coordinate jitter (up to ~1.5km) so posts in the same city don't stack on one pixel
    const baseLat = locData?.latitude ?? 23.0225;
    const baseLng = locData?.longitude ?? 72.5714;
    const jitterLat = ((i % 7) - 3) * 0.004;
    const jitterLng = ((i % 5) - 2) * 0.004;

    const imageList = [];
    if (exp.imageUrl) {
      imageList.push({ url: exp.imageUrl, thumbnailUrl: exp.imageUrl, order: 0 });
    }
    if (Array.isArray(exp.images)) {
      exp.images.forEach((url, idx) => {
        if (url && url !== exp.imageUrl) {
          imageList.push({ url, thumbnailUrl: url, order: idx + 1 });
        }
      });
    }
    if (imageList.length === 0 && dest?.heroImage) {
      imageList.push({ url: dest.heroImage, thumbnailUrl: dest.heroImage, order: 0 });
    }

    const mappedCategory = CATEGORY_MAP[exp.category] || "Cultural";
    const isHiddenGem = i % 3 === 0; // ~33% hidden gems

    postsToInsert.push({
      authorId: author._id,
      title: exp.title,
      caption: exp.description || exp.shortDescription || "",
      destinationId: dest?._id || null,
      destinationName: dest?.name || exp.city || "",
      countryName: dest?.countryName || "India",
      countryCode: dest?.countryCode || "IN",
      isHiddenGem,
      locationId: dbLoc?._id || null,
      locationName: exp.neighbourhood
        ? `${exp.neighbourhood}, ${exp.city}`
        : `${exp.city || "India"}`,
      coordinates: {
        type: "Point",
        coordinates: [Number((baseLng + jitterLng).toFixed(5)), Number((baseLat + jitterLat).toFixed(5))],
      },
      locationPrivacy: "public_exact",
      category: mappedCategory,
      images: imageList,
      hashtags: [
        cityKey.replace(/[^a-z0-9]/g, ""),
        mappedCategory.toLowerCase(),
        isHiddenGem ? "hiddengem" : "averra",
        "india",
      ],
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
      safetyDetails: exp.safetyInformation
        ? [exp.safetyInformation, "Carry water and wear comfortable walking shoes"]
        : ["Verified by AVERRA safety protocols"],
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

  // 5. Also add ~48 international posts from data_pack/destinations.json so other countries have posts too
  const COUNTRY_IMAGES = {
    Japan: [
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=900&q=80",
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=900&q=80",
    ],
    "United States": [
      "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=900&q=80",
      "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=900&q=80",
    ],
    France: [
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900&q=80",
      "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=900&q=80",
    ],
    Italy: [
      "https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?w=900&q=80",
      "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=900&q=80",
    ],
    Thailand: [
      "https://images.unsplash.com/photo-1528181304800-259b08848526?w=900&q=80",
      "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=900&q=80",
    ],
    Indonesia: [
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=900&q=80",
    ],
    Brazil: [
      "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=900&q=80",
      "https://images.unsplash.com/photo-1516306580123-e6e52b1b7b5f?w=900&q=80",
    ],
    Turkey: [
      "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=900&q=80",
      "https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?w=900&q=80",
    ],
    Mexico: [
      "https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?w=900&q=80",
      "https://images.unsplash.com/photo-1512813195386-6cf811ad3542?w=900&q=80",
    ],
    Spain: [
      "https://images.unsplash.com/photo-1543783207-ec64e4d95325?w=900&q=80",
      "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=900&q=80",
    ],
    "United Kingdom": [
      "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=900&q=80",
      "https://images.unsplash.com/photo-1520986606214-8b456906c813?w=900&q=80",
    ],
    Australia: [
      "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=900&q=80",
      "https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?w=900&q=80",
    ],
  };

  for (const [countryName, fallbackImgs] of Object.entries(COUNTRY_IMAGES)) {
    const countryDests = rawDestinations
      .filter((d) => d.countryName === countryName)
      .slice(0, 4);

    countryDests.forEach((d, idx) => {
      const title = `${d.name}: Beyond the Ordinary Local Trail`;
      if (existingTitles.has(title.toLowerCase())) return;

      const destDoc = destBySlug.get(d.id.toLowerCase());
      const author = insiders[idx % insiders.length] || fallbackAuthor;
      const isHiddenGem = idx % 2 === 0;
      const imgUrl = d.heroImage || fallbackImgs[idx % fallbackImgs.length];
      const lat = typeof d.latitude === "number" ? d.latitude : 0;
      const lng = typeof d.longitude === "number" ? d.longitude : 0;

      postsToInsert.push({
        authorId: author._id,
        title,
        caption:
          d.fullDescription ||
          d.shortDescription ||
          `Discover the authentic heritage, neighborhoods, and hidden corners of ${d.name}, ${d.countryName}.`,
        destinationId: destDoc?._id || null,
        destinationName: d.name,
        countryName: d.countryName,
        countryCode: d.countryCode || "",
        isHiddenGem,
        locationName: `${d.name}, ${d.countryName}`,
        coordinates: {
          type: "Point",
          coordinates: [lng, lat],
        },
        locationPrivacy: "public_approximate",
        category: idx % 2 === 0 ? "Cultural" : "Nature",
        images: [{ url: imgUrl, thumbnailUrl: imgUrl, order: 0 }],
        hashtags: [
          d.name.toLowerCase().replace(/[^a-z0-9]/g, ""),
          d.countryName.toLowerCase().replace(/[^a-z0-9]/g, ""),
          isHiddenGem ? "hiddengem" : "explore",
        ],
        travelInfo: {
          bestTimeToVisit: d.bestTimeToVisit || "Spring & Autumn",
          estimatedDuration: "Half day",
          difficulty: "Easy",
          entryFee: "Varies by site",
        },
        included: ["Curated neighborhood route", "Local insider tips", "Photo spots guide"],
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

  if (postsToInsert.length > 0) {
    await Post.insertMany(postsToInsert, { ordered: false });
    console.log(`Inserted ${postsToInsert.length} new posts from data_pack!`);
  } else {
    console.log("All data_pack posts already seeded.");
  }

  const finalCounts = {
    destinations: await Destination.countDocuments(),
    posts: await Post.countDocuments(),
    hiddenGems: await Post.countDocuments({ isHiddenGem: true }),
    indiaPosts: await Post.countDocuments({ countryName: "India" }),
  };
  console.log("Final DB counts:", finalCounts);
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
