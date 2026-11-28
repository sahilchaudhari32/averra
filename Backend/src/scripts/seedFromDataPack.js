import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import connectDB from "../config/db.js";
import Destination from "../models/destination.model.js";
import Location from "../models/location.model.js";
import Post from "../models/post.model.js";
import User from "../models/user.model.js";
import {
  buildDestinationOps,
  buildExperiencePosts,
  buildInternationalPosts,
  syncTouristsAndBuildMap,
} from "./seed.builders.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PACK_DIR = path.join(path.resolve(__dirname, "../../.."), "data_pack");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const readJson = (filename) => JSON.parse(fs.readFileSync(path.join(DATA_PACK_DIR, filename), "utf8"));

async function main() {
  await connectDB();
  console.log("Reading data_pack JSON files...");

  const rawDestinations = readJson("destinations.json").destinations || [];
  const rawExperiences = readJson("experiences.json").experiences || [];
  const rawLocations = readJson("locations.json").locations || [];

  console.log(`Upserting ${rawDestinations.length} destinations...`);
  const destOps = buildDestinationOps(rawDestinations);
  if (destOps.length > 0) {
    const destRes = await Destination.bulkWrite(destOps, { ordered: false });
    console.log(`Destinations upserted: inserted=${destRes.upsertedCount}, matched=${destRes.matchedCount}`);
  }

  const allDests = await Destination.find().lean();
  const destBySlug = new Map(allDests.filter((d) => d.id).map((d) => [d.id.toLowerCase(), d]));
  const destByName = new Map(allDests.filter((d) => d.name).map((d) => [d.name.toLowerCase(), d]));

  const locByName = new Map(
    rawLocations
      .filter((l) => l.name && typeof l.latitude === "number" && typeof l.longitude === "number")
      .map((l) => [l.name.toLowerCase(), l])
  );
  const dbLocs = await Location.find().lean();
  const dbLocByName = new Map(dbLocs.filter((l) => l.name).map((l) => [l.name.toLowerCase(), l]));

  const { tourists, userByName } = await syncTouristsAndBuildMap();
  const fallbackAuthor = tourists[0] || (await User.findOne());
  if (!fallbackAuthor) throw new Error("No users found in DB to assign as post authors.");

  const existingPosts = await Post.find().select("title").lean();
  const existingTitles = new Set(existingPosts.map((p) => p.title.toLowerCase()));

  const postsToInsert = [
    ...buildExperiencePosts({
      rawExperiences, existingTitles, locByName, dbLocByName, destBySlug, destByName, userByName, fallbackAuthor,
    }),
    ...buildInternationalPosts({
      rawDestinations, existingTitles, destBySlug, tourists, fallbackAuthor,
    }),
  ];

  if (postsToInsert.length > 0) {
    await Post.insertMany(postsToInsert, { ordered: false });
    console.log(`Inserted ${postsToInsert.length} new posts from data_pack!`);
  } else {
    console.log("All data_pack posts already seeded.");
  }

  console.log("Final DB counts:", {
    destinations: await Destination.countDocuments(),
    posts: await Post.countDocuments(),
    hiddenGems: await Post.countDocuments({ isHiddenGem: true }),
    indiaPosts: await Post.countDocuments({ countryName: "India" }),
  });
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
