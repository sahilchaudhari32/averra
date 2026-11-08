import Location from "../models/location.model.js";

export const locationController = {
  async search(req, res, next) {
    try {
      const { q, country, limit = 20, page = 1 } = req.query;
      const filter = {};

      if (q && q.trim()) {
        const query = q.trim();
        filter.$or = [
          { name: new RegExp(query, "i") },
          { asciiName: new RegExp(query, "i") },
          { countryName: new RegExp(query, "i") },
        ];
      }

      if (country) {
        filter.countryCode = country.toUpperCase();
      }

      const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
      const [locations, total] = await Promise.all([
        Location.find(filter)
          .sort({ population: -1, name: 1 })
          .skip(skip)
          .limit(Number(limit)),
        Location.countDocuments(filter),
      ]);

      return res.status(200).json({
        success: true,
        message: "Locations retrieved",
        data: locations,
        meta: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const location = await Location.findOne({
        $or: [
          { id: req.params.id },
          { geonameId: isNaN(Number(req.params.id)) ? null : Number(req.params.id) },
        ],
      });

      if (!location) {
        return res.status(404).json({
          success: false,
          message: "Location not found in place directory",
        });
      }

      return res.status(200).json({
        success: true,
        data: location,
      });
    } catch (error) {
      next(error);
    }
  },
};

