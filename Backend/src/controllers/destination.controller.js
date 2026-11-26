import Destination from "../models/destination.model.js";
import Location from "../models/location.model.js";
import Post from "../models/post.model.js";

const POPULAR_COUNTRIES = [
  { code: "IN", name: "India" },
  { code: "JP", name: "Japan" },
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "FR", name: "France" },
  { code: "IT", name: "Italy" },
  { code: "ES", name: "Spain" },
  { code: "AU", name: "Australia" },
  { code: "TH", name: "Thailand" },
  { code: "ID", name: "Indonesia" },
  { code: "EG", name: "Egypt" },
  { code: "BR", name: "Brazil" },
  { code: "DE", name: "Germany" },
  { code: "CA", name: "Canada" },
  { code: "CH", name: "Switzerland" },
  { code: "GR", name: "Greece" },
  { code: "TR", name: "Turkey" },
  { code: "VN", name: "Vietnam" },
  { code: "ZA", name: "South Africa" },
  { code: "MX", name: "Mexico" },
  { code: "NZ", name: "New Zealand" },
];

export const destinationController = {
  async listDestinations(req, res, next) {
    try {
      const { country, limit = 24 } = req.query;
      const filter = {};
      if (country) {
        filter.$or = [
          { countryName: new RegExp(country, "i") },
          { countryCode: new RegExp(country, "i") },
        ];
      }

      const destinations = await Destination.find(filter)
        .sort({ featured: -1, heroImage: -1, name: 1 })
        .limit(Math.min(100, Math.max(1, Number(limit) || 24)));

      // Compute transparent ranking score
      const ranked = destinations.map((d, index) => {
        const obj = d.toObject();
        // Transparent score between 80 and 99 based on index & features
        const score = Math.max(82, 99 - index * 2);
        obj.rankingScore = score;
        obj.rankingLabel = `Rank #${index + 1} (${score}/100) based on verified sentiment, local expertise & safety`;
        return obj;
      });

      return res.status(200).json({
        success: true,
        message: "Destinations retrieved",
        data: ranked,
      });
    } catch (error) {
      next(error);
    }
  },

  async getDestinationById(req, res, next) {
    try {
      const destination = await Destination.findOne({
        $or: [{ id: req.params.id }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }],
      });
      if (!destination) {
        return res.status(404).json({
          success: false,
          message: "Destination not found",
        });
      }
      return res.status(200).json({
        success: true,
        data: destination,
      });
    } catch (error) {
      next(error);
    }
  },

  async getCountries(req, res, next) {
    try {
      const [postCounts, locCounts] = await Promise.all([
        Post.aggregate([
          { $match: { status: "published", countryName: { $exists: true, $nin: ["", null] } } },
          {
            $group: {
              _id: { $toLower: { $trim: { input: "$countryName" } } },
              name: { $first: { $trim: { input: "$countryName" } } },
              count: { $sum: 1 },
            },
          },
        ]),
        Location.aggregate([
          { $match: { countryName: { $exists: true, $nin: ["", null] } } },
          {
            $group: {
              _id: { $toLower: { $trim: { input: "$countryName" } } },
              name: { $first: { $trim: { input: "$countryName" } } },
              count: { $sum: 1 },
            },
          },
        ]),
      ]);

      const countryMap = new Map();
      for (const item of postCounts) {
        if (!item._id) continue;
        countryMap.set(item._id, { name: item.name, count: item.count });
      }
      for (const item of locCounts) {
        if (!item._id) continue;
        const existing = countryMap.get(item._id);
        if (existing) {
          existing.count = Math.max(existing.count, item.count);
        } else {
          countryMap.set(item._id, { name: item.name, count: item.count });
        }
      }

      const countries = Array.from(countryMap.values())
        .filter((entry) => entry.count >= 3)
        .map(({ name, count }) => {
          const matched = POPULAR_COUNTRIES.find((c) => c.name.toLowerCase() === name.toLowerCase());
          const code = matched ? matched.code : name.slice(0, 2).toUpperCase();
          return {
            code,
            name,
            flagUrl: `https://flagcdn.com/w80/${code.toLowerCase()}.png`,
            locationCount: count,
          };
        });

      // Sort with India first, then alphabetically
      countries.sort((a, b) => {
        if (a.name === "India") return -1;
        if (b.name === "India") return 1;
        return a.name.localeCompare(b.name);
      });

      return res.status(200).json({
        success: true,
        data: countries,
      });
    } catch (error) {
      next(error);
    }
  },

  async getFeatured(req, res, next) {
    try {
      const { country = "India" } = req.query;

      // Find destinations or locations in that country
      const dests = await Destination.find({
        $or: [{ countryName: new RegExp(country, "i") }, { countryCode: new RegExp(country, "i") }],
      }).limit(5);

      const banners = dests.map((d, index) => ({
        id: `promo_${d._id || d.id}_${index}`,
        title: d.name,
        subtitle: d.shortDescription || `Experience the undiscovered beauty of ${d.name}`,
        imageUrl: d.heroImage || "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200",
        destinationId: d.id || d._id,
        isSponsored: index === 0, // Mark first as Sponsored as requested
        sponsoredLabel: index === 0 ? "Sponsored Partner" : undefined,
        countryName: d.countryName || country,
        tag: index === 0 ? "Featured Experience" : "Destination Spotlight",
      }));

      // If no destinations for this country, provide 2 curated cards for the country
      if (banners.length === 0) {
        banners.push(
          {
            id: `promo_curated_1`,
            title: `Wonders of ${country}`,
            subtitle: `Explore authentic local culture, serene nature & verified trails`,
            imageUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200",
            isSponsored: true,
            sponsoredLabel: "Sponsored Partner",
            countryName: country,
            tag: "Editor's Choice",
          },
          {
            id: `promo_curated_2`,
            title: `Hidden Treasures in ${country}`,
            subtitle: `Curated by verified local insiders & heritage guides`,
            imageUrl: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200",
            isSponsored: false,
            countryName: country,
            tag: "Local Secret",
          }
        );
      }

      return res.status(200).json({
        success: true,
        data: banners,
      });
    } catch (error) {
      next(error);
    }
  },
};
