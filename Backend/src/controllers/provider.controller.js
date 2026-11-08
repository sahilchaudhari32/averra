import User from "../models/user.model.js";
import Experience from "../models/experience.model.js";

export const providerController = {
  async getProviderProfile(req, res, next) {
    try {
      const user = await User.findById(req.params.id);
      if (!user || user.role !== "insider") {
        return res.status(404).json({
          success: false,
          message: "Local insider not found",
        });
      }

      // Respect provider consent to publish contact information
      const publicData = {
        id: user._id,
        _id: user._id,
        name: user.name,
        displayName: user.name,
        providerType: user.providerType || "guide",
        bio: user.bio || "",
        avatarUrl: user.avatarUrl || "",
        languages: user.languages || [],
        homeCity: user.homeCity || "",
        verificationStatus: user.verificationStatus || "verified",
        verifiedAt: user.verifiedAt,
        phonePublic: user.consentToPublishContact ? user.phonePublic : null,
        whatsappPublic: user.consentToPublishContact ? user.whatsappPublic : null,
        emailPublic: user.consentToPublishContact ? user.emailPublic : null,
        website: user.website || null,
        serviceAreas: user.serviceAreas || [],
        workingHours: user.workingHours || null,
        meetingPoint: user.meetingPoint || null,
      };

      // Get published experiences by this insider
      const experiences = await Experience.find({
        hostId: user._id,
        status: "approved",
      }).select("title images media price currency city durationMinutes isDemo");

      return res.status(200).json({
        success: true,
        data: {
          provider: publicData,
          experiences,
        },
      });
    } catch (error) {
      next(error);
    }
  },
};

