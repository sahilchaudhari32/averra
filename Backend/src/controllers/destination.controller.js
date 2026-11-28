import Destination from "../models/destination.model.js";
import Location from "../models/location.model.js";
import Post from "../models/post.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import { buildCountryList, buildFeaturedBanners, rankDestinations } from "../utils/destination.helpers.js";

const countryGroupStage = {
  $group: {
    _id: { $toLower: { $trim: { input: "$countryName" } } },
    name: { $first: { $trim: { input: "$countryName" } } },
    count: { $sum: 1 },
  },
};

export const destinationController = {
  listDestinations: asyncHandler(async (req, res) => {
    const { country, limit = 24 } = req.query;
    const filter = country
      ? { $or: [{ countryName: new RegExp(country, "i") }, { countryCode: new RegExp(country, "i") }] }
      : {};

    const destinations = await Destination.find(filter)
      .sort({ featured: -1, heroImage: -1, name: 1 })
      .limit(Math.min(100, Math.max(1, Number(limit) || 24)));

    return res.status(200).json({
      success: true,
      message: "Destinations retrieved",
      data: rankDestinations(destinations),
    });
  }),

  getDestinationById: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const destination = await Destination.findOne({
      $or: [{ id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }],
    });
    if (!destination) {
      return res.status(404).json({ success: false, message: "Destination not found" });
    }
    return res.status(200).json({ success: true, data: destination });
  }),

  getCountries: asyncHandler(async (_req, res) => {
    const [postCounts, locCounts] = await Promise.all([
      Post.aggregate([
        { $match: { status: "published", countryName: { $exists: true, $nin: ["", null] } } },
        countryGroupStage,
      ]),
      Location.aggregate([
        { $match: { countryName: { $exists: true, $nin: ["", null] } } },
        countryGroupStage,
      ]),
    ]);

    return res.status(200).json({
      success: true,
      data: buildCountryList(postCounts, locCounts),
    });
  }),

  getFeatured: asyncHandler(async (req, res) => {
    const { country = "India" } = req.query;
    const dests = await Destination.find({
      $or: [{ countryName: new RegExp(country, "i") }, { countryCode: new RegExp(country, "i") }],
    }).limit(5);

    return res.status(200).json({
      success: true,
      data: buildFeaturedBanners(dests, country),
    });
  }),
};
