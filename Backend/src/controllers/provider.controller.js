import User from "../models/user.model.js";
import Experience from "../models/experience.model.js";
import Post from "../models/post.model.js";

export const providerController = {
  async getProviderProfile(req, res, next) {
    try {
      const user = await User.findById(req.params.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      // Respect provider consent to publish contact information
      const publicData = {
        id: user._id,
        _id: user._id,
        name: user.name,
        username: user.username || "",
        role: user.role,
        displayName: user.name,
        providerType: user.role === "insider" ? user.providerType || "guide" : "explorer",
        bio: user.bio || "",
        avatarUrl: user.avatarUrl || "",
        languages: user.languages || [],
        homeCity: user.homeCity || "",
        verificationStatus: user.verificationStatus || "unverified",
        verifiedAt: user.verifiedAt,
        phonePublic: user.consentToPublishContact ? user.phonePublic : null,
        whatsappPublic: user.consentToPublishContact ? user.whatsappPublic : null,
        emailPublic: user.consentToPublishContact ? user.emailPublic : null,
        website: user.website || null,
        serviceAreas: user.serviceAreas || [],
        workingHours: user.workingHours || null,
        meetingPoint: user.meetingPoint || null,
      };

      const [experiences, posts] = await Promise.all([
        user.role === "insider"
          ? Experience.find({
              hostId: user._id,
              status: "approved",
            }).select("title images media price currency city durationMinutes isDemo")
          : Promise.resolve([]),
        Post.find({
          authorId: user._id,
          status: "published",
          moderationStatus: { $ne: "rejected" },
        })
          .sort({ createdAt: -1 })
          .limit(30)
          .select("title images category locationName destinationName isHiddenGem ratingAverage createdAt"),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          provider: publicData,
          experiences,
          posts,
        },
      });
    } catch (error) {
      next(error);
    }
  },
};

