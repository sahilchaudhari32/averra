import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import User from "../models/user.model.js";
import Experience from "../models/experience.model.js";
import Booking from "../models/booking.model.js";
import Itinerary from "../models/itinerary.model.js";
import Favourite from "../models/favourite.model.js";
import Report from "../models/report.model.js";
import Destination from "../models/destination.model.js";
import Location from "../models/location.model.js";
import Guidebook from "../models/guidebook.model.js";
import Category from "../models/category.model.js";
import Notification from "../models/notification.model.js";
import Review from "../models/review.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPackDir = path.resolve(__dirname, "../../../data_pack");

export const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/averra";
    console.log(`[AVERRA Seed] Connecting to MongoDB: ${mongoUri}...`);
    await mongoose.connect(mongoUri);
    console.log("[AVERRA Seed] Connected successfully.");

    // Clear existing collections
    console.log("[AVERRA Seed] Cleaning old collections...");
    await Promise.all([
      User.deleteMany({}),
      Experience.deleteMany({}),
      Booking.deleteMany({}),
      Itinerary.deleteMany({}),
      Favourite.deleteMany({}),
      Report.deleteMany({}),
      Destination.deleteMany({}),
      Location.deleteMany({}),
      Guidebook.deleteMany({}),
      Category.deleteMany({}),
      Notification.deleteMany({}),
      Review.deleteMany({}),
    ]);

    // 1. Seed Categories
    console.log("[AVERRA Seed] Seeding Categories...");
    const categoriesData = [
      { id: "culture-heritage", label: "Culture & Heritage", icon: "library", order: 1 },
      { id: "food-drink", label: "Food & Drink", icon: "restaurant", order: 2 },
      { id: "arts-crafts", label: "Arts & Crafts", icon: "color-palette", order: 3 },
      { id: "local-tours", label: "Local Tours", icon: "walk", order: 4 },
      { id: "nature-outdoors", label: "Nature & Outdoors", icon: "leaf", order: 5 },
      { id: "markets-shopping", label: "Markets & Shopping", icon: "cart", order: 6 },
      { id: "adventure", label: "Adventure", icon: "compass", order: 7 },
      { id: "wellness", label: "Wellness", icon: "heart", order: 8 },
    ];
    await Category.insertMany(categoriesData);

    // 2. Seed Locations from data_pack/locations.json
    console.log("[AVERRA Seed] Importing Populated Places into Location collection...");
    const locationsFilePath = path.join(dataPackDir, "locations.json");
    if (fs.existsSync(locationsFilePath)) {
      const locationsRaw = JSON.parse(fs.readFileSync(locationsFilePath, "utf8"));
      const locList = (locationsRaw.locations || []).slice(0, 1000).map((l) => ({
        id: l.id,
        geonameId: l.geonameId || null,
        name: l.name,
        asciiName: l.asciiName || l.name,
        countryCode: l.countryCode || "IN",
        countryName: l.countryName || "India",
        admin1Code: l.admin1Code || "",
        latitude: l.latitude || 0,
        longitude: l.longitude || 0,
        population: l.population || 100000,
        timezone: l.timezone || "Asia/Kolkata",
        source: l.source || "GeoNames",
        license: l.license || "CC BY 4.0",
        attribution: l.attribution || "GeoNames",
        isDemo: l.isDemo || false,
      }));
      const realLocations = [
        {
          id: "geonames:1279233",
          geonameId: 1279233,
          name: "Ahmedabad",
          asciiName: "Ahmedabad",
          countryCode: "IN",
          countryName: "India",
          admin1Code: "09",
          latitude: 23.0225,
          longitude: 72.5714,
          population: 7645000,
          timezone: "Asia/Kolkata",
          source: "GeoNames",
          license: "CC BY 4.0",
          attribution: "GeoNames, CC BY 4.0",
          isDemo: false,
        },
        {
          id: "geonames:1269515",
          geonameId: 1269515,
          name: "Jaipur",
          asciiName: "Jaipur",
          countryCode: "IN",
          countryName: "India",
          admin1Code: "24",
          latitude: 26.9124,
          longitude: 75.7873,
          population: 3046163,
          timezone: "Asia/Kolkata",
          source: "GeoNames",
          license: "CC BY 4.0",
          attribution: "GeoNames, CC BY 4.0",
          isDemo: false,
        },
        {
          id: "geonames:1253991",
          geonameId: 1253991,
          name: "Udaipur",
          asciiName: "Udaipur",
          countryCode: "IN",
          countryName: "India",
          admin1Code: "24",
          latitude: 24.5854,
          longitude: 73.7125,
          population: 451100,
          timezone: "Asia/Kolkata",
          source: "GeoNames",
          license: "CC BY 4.0",
          attribution: "GeoNames, CC BY 4.0",
          isDemo: false,
        },
      ];
      await Location.insertMany([...realLocations, ...locList], { ordered: false });
      console.log(`[AVERRA Seed] Successfully imported ${locList.length} locations.`);
    }

    // 3. Seed Destinations (Curated authentic destinations + demo destinations)
    console.log("[AVERRA Seed] Seeding Curated Destinations...");
    const destinations = [
      {
        id: "ahmedabad",
        name: "Ahmedabad",
        locationId: "geonames:1279233",
        countryCode: "IN",
        countryName: "India",
        shortDescription: "India's first UNESCO World Heritage City, famous for pols, havelis, and vibrant food lanes.",
        fullDescription: "Ahmedabad, on the banks of the Sabarmati River, is renowned for its centuries-old walled city, intricate wooden carvings, traditional pols (residential clusters), bustling street markets, and thriving textile artisan community.",
        heroImage: "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=1200",
        bestTimeToVisit: "October to March",
        featured: true,
        source: "AVERRA Verified Heritage Team",
        isDemo: false,
      },
      {
        id: "jaipur",
        name: "Jaipur",
        locationId: "geonames:1269515",
        countryCode: "IN",
        countryName: "India",
        shortDescription: "The iconic Pink City of royal palaces, block print artisans, and historic bazaars.",
        fullDescription: "Jaipur, capital of Rajasthan, combines royal Rajput architecture with alive craft traditions including natural indigo block printing, handmade blue pottery, stone carving, and fragrant gemstone and spice alleys.",
        heroImage: "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1200",
        bestTimeToVisit: "November to February",
        featured: true,
        source: "AVERRA Verified Heritage Team",
        isDemo: false,
      },
      {
        id: "udaipur",
        name: "Udaipur",
        locationId: "geonames:1253991",
        countryCode: "IN",
        countryName: "India",
        shortDescription: "The City of Lakes, exquisite Mewar miniature art studios, and serene ghats.",
        fullDescription: "Surrounded by the Aravalli hills, Udaipur offers centuries of Mewar history, traditional miniature painters, serene heritage boat routes, and intimate rooftop sunset views over Lake Pichola.",
        heroImage: "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=1200",
        bestTimeToVisit: "September to March",
        featured: true,
        source: "AVERRA Verified Heritage Team",
        isDemo: false,
      },
      // Demo destinations from data pack
      {
        id: "DEMO-DEST-001",
        name: "Demo Heritage Quarter",
        locationId: "DEMO-LOC-0001",
        countryCode: "DEMO",
        countryName: "Demo Land",
        shortDescription: "Demo editorial introduction to heritage quarter, created for AVERRA interface testing.",
        fullDescription: "Demo showcase destination for testing location filtering and discovery.",
        heroImage: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=1200",
        bestTimeToVisit: "Year-round",
        featured: false,
        source: "Synthetic demo fixture",
        isDemo: true,
      },
      {
        id: "DEMO-DEST-002",
        name: "Demo Riverside Market",
        locationId: "DEMO-LOC-0002",
        countryCode: "DEMO",
        countryName: "Demo Land",
        shortDescription: "Demo editorial introduction to riverside market, created for AVERRA interface testing.",
        fullDescription: "Demo showcase destination for testing location filtering and discovery.",
        heroImage: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200",
        bestTimeToVisit: "Year-round",
        featured: false,
        source: "Synthetic demo fixture",
        isDemo: true,
      },
    ];
    await Destination.insertMany(destinations);

    // 4. Seed Users (Admin, Local Insiders, Tourists)
    console.log("[AVERRA Seed] Seeding Users with secure bcrypt hashes...");
    const adminPasswordHash = await bcrypt.hash("Admin123!", 10);
    const hostPasswordHash = await bcrypt.hash("Host123!", 10);
    const touristPasswordHash = await bcrypt.hash("Tourist123!", 10);

    const admin = await User.create({
      name: "AVERRA Platform Admin",
      email: "admin@averra.com",
      passwordHash: adminPasswordHash,
      role: "admin",
      bio: "AVERRA global operations and content moderation lead.",
      status: "active",
    });

    const hostAarav = await User.create({
      name: "Aarav Mehta",
      email: "aarav@averra.com",
      passwordHash: hostPasswordHash,
      role: "insider",
      providerType: "guide",
      bio: "Heritage walk curator and architectural researcher born in the walled city of Ahmedabad. Leading authentic historic walks since 2017.",
      homeCity: "Ahmedabad",
      languages: ["English", "Gujarati", "Hindi"],
      serviceAreas: ["Old Ahmedabad", "Sabarmati", "Sarkhej"],
      meetingPoint: "Swaminarayan Mandir Gate, Kalupur",
      workingHours: "07:00 - 21:00 IST",
      consentToPublishContact: true,
      phonePublic: "+91 98250 12345",
      whatsappPublic: "+91 98250 12345",
      emailPublic: "aarav.walks@averra.com",
      verificationStatus: "verified",
      verifiedAt: new Date("2026-01-15"),
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300",
      status: "active",
    });

    const hostPriya = await User.create({
      name: "Priya Sharma",
      email: "priya@averra.com",
      passwordHash: hostPasswordHash,
      role: "insider",
      providerType: "seller",
      bio: "Fourth-generation textile artisan and natural block printing specialist in Jaipur. Dedicated to preserving sustainable Chippa artisan crafts.",
      homeCity: "Jaipur",
      languages: ["English", "Hindi"],
      serviceAreas: ["Sanganer", "Bagru", "Johari Bazaar"],
      meetingPoint: "Bagru Craft Guild Center",
      workingHours: "09:00 - 18:00 IST",
      consentToPublishContact: true,
      phonePublic: "+91 94140 56789",
      whatsappPublic: "+91 94140 56789",
      emailPublic: "priya.textiles@averra.com",
      verificationStatus: "verified",
      verifiedAt: new Date("2026-02-10"),
      avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300",
      status: "active",
    });

    const hostVikram = await User.create({
      name: "Vikram Singh",
      email: "vikram@averra.com",
      passwordHash: hostPasswordHash,
      role: "insider",
      providerType: "guide",
      bio: "Mewar cultural historian and miniature painting enthusiast. Sharing the secrets and lake heritage of historic Udaipur.",
      homeCity: "Udaipur",
      languages: ["English", "Hindi", "Rajasthani"],
      serviceAreas: ["Old City Udaipur", "Lake Pichola", "Fateh Sagar"],
      meetingPoint: "Gangaur Ghat Steps, Udaipur",
      workingHours: "06:30 - 19:30 IST",
      consentToPublishContact: true,
      phonePublic: "+91 97840 98765",
      whatsappPublic: "+91 97840 98765",
      emailPublic: "vikram.mewar@averra.com",
      verificationStatus: "verified",
      verifiedAt: new Date("2026-02-20"),
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300",
      status: "active",
    });

    const hostDemo = await User.create({
      name: "Luca Rossi (Demo Host)",
      email: "luca@averra.com",
      passwordHash: hostPasswordHash,
      role: "insider",
      providerType: "host",
      bio: "Sample host profile for testing experience details.",
      homeCity: "Demo City",
      languages: ["English", "Italian"],
      consentToPublishContact: false,
      verificationStatus: "unverified",
      avatarUrl: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=300",
      status: "active",
    });

    const tourist = await User.create({
      name: "Rohan Desai",
      email: "tourist@averra.com",
      passwordHash: touristPasswordHash,
      role: "tourist",
      bio: "Curious traveller passionate about local textiles, traditional culinary crafts, and historical alleys.",
      homeCity: "Mumbai",
      avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300",
      status: "active",
    });

    const tourist2 = await User.create({
      name: "Maya Lin",
      email: "alex@averra.com",
      passwordHash: touristPasswordHash,
      role: "tourist",
      bio: "Documenting authentic culture, street flavours, and ancient architecture.",
      homeCity: "Singapore",
      avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300",
      status: "active",
    });

    // 5. Seed Experiences (Authentic verified listings + demo showcase listings)
    console.log("[AVERRA Seed] Seeding Experiences...");
    const experiences = [
      // AHMEDABAD EXPERIENCES
      {
        hostId: hostAarav._id,
        externalId: "EXP-AMD-001",
        title: "Old Ahmedabad Pol & Haveli Heritage Walk",
        summary: "Step through 600-year-old wooden carved lanes, subterranean wells, and community bird feeders.",
        description:
          "Join architectural researcher Aarav Mehta for an intimate morning exploration through the UNESCO World Heritage Walled City of Ahmedabad. Wander through narrow labyrinthine pols (gated communities), admire centuries-old carved wooden facades (Havelis), discover secret rain-harvesting tankas, and visit the serene 19th-century Harkunwar Shethani Haveli. Conclude with traditional Gujarati chai and warm fafda in a heritage courtyard.",
        category: "culture-heritage",
        experienceType: "guided-experience",
        tags: ["ahmedabad", "heritage-walk", "unesco", "architecture", "pols"],
        city: "Ahmedabad",
        destinationId: "ahmedabad",
        destinationName: "Ahmedabad",
        locationId: "geonames:1279233",
        neighbourhood: "Old City Pols",
        approximateAddress: "Kalupur Swaminarayan Temple Courtyard, Ahmedabad",
        meetingPoint: "Main Gate, Kalupur Swaminarayan Mandir, Relief Road",
        price: 18,
        currency: "USD",
        priceUnit: "per person",
        durationMinutes: 150,
        minGroupSize: 1,
        maxGroupSize: 8,
        images: [
          "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=1200",
          "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=1200",
        ],
        media: [
          {
            imageUrl: "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=1200",
            imageTitle: "Historic Pol Architecture of Ahmedabad",
            photographerName: "Sanket Shah",
            attribution: "Photo by Sanket Shah on Unsplash",
            license: "Unsplash Free License",
            source: "Verified Unsplash Contributor",
            isDemo: false,
          },
        ],
        inclusions: [
          "Expert local architectural guide",
          "Access to private 18th-century heritage haveli",
          "Fresh morning tea and traditional local breakfast",
          "Printed pol architectural map guide",
        ],
        exclusions: [
          "Hotel transportation",
          "Personal shopping expenses",
        ],
        accessibility: "Moderate walking over uneven cobblestone surfaces. Comfortable footwear recommended.",
        safetyInformation: "Morning walk operates before heavy traffic. Guide carries a certified first aid kit.",
        status: "approved",
        source: "AVERRA Verified Heritage Partner",
        verifiedAt: new Date("2026-02-01"),
        ratingAverage: 4.9,
        ratingCount: 14,
        isDemo: false,
      },
      {
        hostId: hostAarav._id,
        externalId: "EXP-AMD-002",
        title: "Night Food & Spice Heritage Trail at Manek Chowk",
        summary: "Experience the historic bullion market transforming into a legendary late-night culinary spectacle.",
        description:
          "By day, Manek Chowk is a bustling jewelry and bullion bazaar; by night, it transforms into Ahmedabad's most celebrated street food haven. Led by lifelong resident Aarav, taste iconic delicacies including authentic hand-churned kulfi, freshly tossed Gwalior butter dosas, melt-in-mouth maska bun, and aromatic spiced chocolate sandwiches, while discovering the folklore behind the royal square named after Saint Baba Maneknath.",
        category: "food-drink",
        experienceType: "guided-experience",
        tags: ["ahmedabad", "street-food", "manek-chowk", "night-walk", "culinary"],
        city: "Ahmedabad",
        destinationId: "ahmedabad",
        destinationName: "Ahmedabad",
        locationId: "geonames:1279233",
        neighbourhood: "Manek Chowk",
        approximateAddress: "Manek Chowk Square, near Jama Masjid, Ahmedabad",
        meetingPoint: "East Gate of Jama Masjid, Manek Chowk",
        price: 22,
        currency: "USD",
        priceUnit: "per person",
        durationMinutes: 120,
        minGroupSize: 2,
        maxGroupSize: 6,
        images: [
          "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200",
          "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200",
        ],
        media: [
          {
            imageUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200",
            imageTitle: "Night culinary stalls in historic square",
            photographerName: "Prateek Katyal",
            attribution: "Photo by Prateek Katyal on Unsplash",
            license: "Unsplash Free License",
            source: "Verified Unsplash Contributor",
            isDemo: false,
          },
        ],
        inclusions: [
          "Curated 5-course street tasting menu",
          "Mineral bottled water and spiced mint cooler",
          "Hygiene-verified vendor selection",
          "Local insider culinary commentary",
        ],
        exclusions: ["Alcoholic beverages (Gujarat is a dry state)", "Personal additional orders"],
        accessibility: "Standing and walking in busy market lanes. Street level with no stairs.",
        safetyInformation: "All tasting stops follow strict hygiene and purified water standards.",
        status: "approved",
        source: "AVERRA Verified Culinary Partner",
        verifiedAt: new Date("2026-02-05"),
        ratingAverage: 4.8,
        ratingCount: 19,
        isDemo: false,
      },

      // JAIPUR EXPERIENCES
      {
        hostId: hostPriya._id,
        externalId: "EXP-JPR-001",
        title: "Bagru Traditional Natural Dye & Hand Block Printing Masterclass",
        summary: "Carve, mix organic indigo and madder dyes, and print your own authentic Rajasthani scarf with Chippa masters.",
        description:
          "Immerse yourself in Bagru village, 30 km outside Jaipur, where the Chippa community has practiced hand-block printing with natural plant dyes for over 450 years. Under the gentle guidance of master artisan Priya Sharma, learn the centuries-old Dabu mud-resist technique, mix rich organic fermented indigo and harda mordants, and create your own pure cotton stole using hand-carved teak wood blocks to take home.",
        category: "arts-crafts",
        experienceType: "guided-experience",
        tags: ["jaipur", "block-printing", "bagru", "textiles", "workshop", "craft"],
        city: "Jaipur",
        destinationId: "jaipur",
        destinationName: "Jaipur",
        locationId: "geonames:1269515",
        neighbourhood: "Bagru Artisan Colony",
        approximateAddress: "Chippa Mohalla, Bagru, Jaipur, Rajasthan",
        meetingPoint: "Bagru Artisan Guild Center, Main Bypass Road",
        price: 35,
        currency: "USD",
        priceUnit: "per person",
        durationMinutes: 240,
        minGroupSize: 1,
        maxGroupSize: 6,
        images: [
          "https://images.unsplash.com/photo-1544816155-12df9643f363?w=1200",
          "https://images.unsplash.com/photo-1582738411706-bfc8e691d1c2?w=1200",
        ],
        media: [
          {
            imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=1200",
            imageTitle: "Hand Block Printing Wooden Stamps and Natural Indigo",
            photographerName: "Annie Spratt",
            attribution: "Photo by Annie Spratt on Unsplash",
            license: "Unsplash Free License",
            source: "Verified Unsplash Contributor",
            isDemo: false,
          },
        ],
        inclusions: [
          "Raw pure cotton fabric and stoles to print and keep",
          "All natural dyes (indigo, turmeric, madder root, pomegranate)",
          "Hands-on guidance from master Chippa artisan",
          "Traditional Rajasthani thali lunch at artisan family home",
        ],
        exclusions: ["Inter-city transport to Bagru (cab options provided)"],
        accessibility: "Workshop is wheelchair accessible at ground level. Cotton aprons provided.",
        safetyInformation: "All natural, non-toxic plant pigments. No synthetic chemicals used.",
        status: "approved",
        source: "AVERRA Verified Craft Guild",
        verifiedAt: new Date("2026-02-12"),
        ratingAverage: 5.0,
        ratingCount: 22,
        isDemo: false,
      },
      {
        hostId: hostPriya._id,
        externalId: "EXP-JPR-002",
        title: "Amber Fort Secret Bastions & Artisan Enclave Walking Trail",
        summary: "Ascend the quiet medieval cobblestones behind Amber Fort through artisan stone-carvers and stepwells.",
        description:
          "Bypass the crowded main tourist gates and discover the timeless artisan town nestled below the ramparts of Amber. Explore ancient Panna Meena Ka Kund stepwell with its geometric interlocking staircases, wander through silent Havelis of royal perfume makers, and witness seventh-generation marble sculptors chisel temple idols from Makrana white marble.",
        category: "culture-heritage",
        experienceType: "guided-experience",
        tags: ["jaipur", "amber", "stepwell", "heritage-trail", "rajasthan"],
        city: "Jaipur",
        destinationId: "jaipur",
        destinationName: "Jaipur",
        locationId: "geonames:1269515",
        neighbourhood: "Old Amber Town",
        approximateAddress: "Panna Meena Ka Kund, Amber, Jaipur",
        meetingPoint: "Steps of Panna Meena Kund, Amber",
        price: 25,
        currency: "USD",
        priceUnit: "per person",
        durationMinutes: 180,
        minGroupSize: 1,
        maxGroupSize: 8,
        images: [
          "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1200",
          "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=1200",
        ],
        media: [
          {
            imageUrl: "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1200",
            imageTitle: "Amber Historic Stepwell and Rajput Ramparts",
            photographerName: "Aman Upadhyay",
            attribution: "Photo by Aman Upadhyay on Unsplash",
            license: "Unsplash Free License",
            source: "Verified Unsplash Contributor",
            isDemo: false,
          },
        ],
        inclusions: [
          "Guided architectural walk",
          "Heritage stepwell entry and photography guidance",
          "Artisan stone carver studio visit",
          "Spiced masala chai and kachori snack",
        ],
        exclusions: ["Amber Fort Palace museum tickets"],
        accessibility: "Moderate walking with stone incline pathways. Sun hats recommended.",
        safetyInformation: "Careful footing around historic stepwells. Follow guide directions at all times.",
        status: "approved",
        source: "AVERRA Verified Heritage Partner",
        verifiedAt: new Date("2026-02-14"),
        ratingAverage: 4.9,
        ratingCount: 16,
        isDemo: false,
      },

      // UDAIPUR EXPERIENCES
      {
        hostId: hostVikram._id,
        externalId: "EXP-UDR-001",
        title: "Mewar Miniature Painting & Artisan Studio Workshop",
        summary: "Learn the delicate single-hair squirrel brush technique from a lineage Mewar court painter.",
        description:
          "In an airy courtyard studio overlooking Lake Pichola, master artist Vikram Singh welcomes you to experience the refined art of Rajasthani miniature painting. Learn how natural stone mineral colours (lapis lazuli, malachite, saffron, silver leaf) are ground on marble plates, master the intricate brushstrokes using traditional squirrel-tail hair brushes, and paint your own traditional miniature motif on antique handmade silk paper.",
        category: "arts-crafts",
        experienceType: "guided-experience",
        tags: ["udaipur", "miniature-painting", "mewar", "art", "workshop", "pichola"],
        city: "Udaipur",
        destinationId: "udaipur",
        destinationName: "Udaipur",
        locationId: "geonames:1253991",
        neighbourhood: "Old City Pichola",
        approximateAddress: "Lal Ghat Heritage Lane, Udaipur, Rajasthan",
        meetingPoint: "Lal Ghat Steps, near Jagdish Temple",
        price: 30,
        currency: "USD",
        priceUnit: "per person",
        durationMinutes: 180,
        minGroupSize: 1,
        maxGroupSize: 6,
        images: [
          "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=1200",
          "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=1200",
        ],
        media: [
          {
            imageUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=1200",
            imageTitle: "Traditional Rajasthani Miniature Palette and Fine Brushes",
            photographerName: "Khadija Yousaf",
            attribution: "Photo by Khadija Yousaf on Unsplash",
            license: "Unsplash Free License",
            source: "Verified Unsplash Contributor",
            isDemo: false,
          },
        ],
        inclusions: [
          "All authentic mineral pigments and gold/silver leaf materials",
          "Handmade antique silk paper surface",
          "Your custom completed miniature painting framed in silk matting",
          "Fresh herbal tea and local almond sweets",
        ],
        exclusions: ["Professional framing services (available upon request)"],
        accessibility: "Comfortable seated studio environment with natural northern light.",
        safetyInformation: "Non-toxic mineral and vegetable pigments.",
        status: "approved",
        source: "AVERRA Verified Artisan Partner",
        verifiedAt: new Date("2026-02-18"),
        ratingAverage: 5.0,
        ratingCount: 11,
        isDemo: false,
      },
      {
        hostId: hostVikram._id,
        externalId: "EXP-UDR-002",
        title: "Lake Pichola Sunrise Heritage & Local Ghats Walk",
        summary: "Witness morning rituals, quiet temple bells, and serene reflection spots before the city awakens.",
        description:
          "Experience the magical stillness of Udaipur as dawn breaks over the Aravalli range. Vikram guides you through ancient ghats (Gangaur Ghat, Ambrai Ghat, Hanuman Ghat), explaining Mewar water architecture, the history of royal cenotaphs, and morning devotional music at 400-year-old Jagdish Temple, ending with panoramic lake views from a secluded heritage terrace.",
        category: "local-tours",
        experienceType: "guided-experience",
        tags: ["udaipur", "sunrise", "ghats", "lake-pichola", "heritage-walk"],
        city: "Udaipur",
        destinationId: "udaipur",
        destinationName: "Udaipur",
        locationId: "geonames:1253991",
        neighbourhood: "Gangaur Ghat",
        approximateAddress: "Gangaur Ghat Marg, Udaipur, Rajasthan",
        meetingPoint: "Badi Pol Gate, City Palace Entrance",
        price: 20,
        currency: "USD",
        priceUnit: "per person",
        durationMinutes: 120,
        minGroupSize: 1,
        maxGroupSize: 8,
        images: [
          "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=1200",
          "https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?w=1200",
        ],
        media: [
          {
            imageUrl: "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=1200",
            imageTitle: "Sunrise over Lake Pichola and historic palace ghats",
            photographerName: "Sayan Nath",
            attribution: "Photo by Sayan Nath on Unsplash",
            license: "Unsplash Free License",
            source: "Verified Unsplash Contributor",
            isDemo: false,
          },
        ],
        inclusions: [
          "Guided historical narrative by local historian",
          "Temple visit and morning blessing explanation",
          "Rooftop morning tea with Lake Pichola vista",
        ],
        exclusions: ["Boat ride fares (optional post-walk)"],
        accessibility: "Ghat steps require walking up and down stone stairs.",
        safetyInformation: "Sturdy walking shoes recommended for damp stone ghats in morning.",
        status: "approved",
        source: "AVERRA Verified Heritage Partner",
        verifiedAt: new Date("2026-02-22"),
        ratingAverage: 4.9,
        ratingCount: 15,
        isDemo: false,
      },

      // DEMO SHOWCASE EXPERIENCES (marked with isDemo: true and DEMO- IDs)
      {
        hostId: hostDemo._id,
        externalId: "DEMO-EXP-001",
        title: "Hidden Heritage Walk (Demo)",
        summary: "A sample guided walk through a fictional heritage district.",
        description:
          "A sample guided walk through a fictional heritage district. This sample listing demonstrates the AVERRA experience detail layout. All operational details are placeholders.",
        category: "culture-heritage",
        experienceType: "guided-experience",
        tags: ["demo", "heritage", "walk"],
        city: "Demo Heritage Quarter",
        destinationId: "DEMO-DEST-001",
        destinationName: "Demo Heritage Quarter",
        locationId: "DEMO-LOC-0001",
        neighbourhood: "Quarter Alpha",
        approximateAddress: "Demo meeting point — replace with verified address",
        meetingPoint: "Demo meeting point — replace with verified address",
        price: 20,
        currency: "USD",
        priceUnit: "per person",
        durationMinutes: 120,
        minGroupSize: 1,
        maxGroupSize: 8,
        images: ["https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=1200"],
        media: [
          {
            imageUrl: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=1200",
            imageTitle: "Coastal village sample image",
            photographerName: "Unsplash Contributor",
            attribution: "Demo visual placeholder",
            license: "Check source licence",
            source: "Unsplash placeholder",
            isDemo: true,
          },
        ],
        inclusions: ["Sample inclusion"],
        exclusions: ["Sample exclusion"],
        accessibility: "Not verified",
        safetyInformation: "Demo content; replace with locally verified safety guidance.",
        status: "approved",
        source: "Synthetic AVERRA demo fixture",
        verifiedAt: null,
        ratingAverage: 0,
        ratingCount: 0,
        isDemo: true,
      },
      {
        hostId: hostDemo._id,
        externalId: "DEMO-EXP-002",
        title: "Market Tastes Trail (Demo)",
        summary: "A sample tasting route for demonstrating food discovery.",
        description:
          "A sample tasting route for demonstrating food discovery. This sample listing demonstrates the AVERRA experience detail layout. All operational details are placeholders.",
        category: "food-drink",
        experienceType: "guided-experience",
        tags: ["demo", "food", "market"],
        city: "Demo Riverside Market",
        destinationId: "DEMO-DEST-002",
        destinationName: "Demo Riverside Market",
        locationId: "DEMO-LOC-0002",
        neighbourhood: "Riverside Market",
        approximateAddress: "Demo meeting point — replace with verified address",
        meetingPoint: "Demo meeting point — replace with verified address",
        price: 25,
        currency: "USD",
        priceUnit: "per person",
        durationMinutes: 150,
        minGroupSize: 1,
        maxGroupSize: 6,
        images: ["https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200"],
        media: [
          {
            imageUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200",
            imageTitle: "Landscape sample image",
            photographerName: "Unsplash Contributor",
            attribution: "Demo visual placeholder",
            license: "Check source licence",
            source: "Unsplash placeholder",
            isDemo: true,
          },
        ],
        inclusions: ["Sample food inclusion"],
        exclusions: ["Sample exclusion"],
        accessibility: "Not verified",
        safetyInformation: "Demo content; replace with locally verified safety guidance.",
        status: "approved",
        source: "Synthetic AVERRA demo fixture",
        verifiedAt: null,
        ratingAverage: 0,
        ratingCount: 0,
        isDemo: true,
      },
      // PENDING MODERATION EXPERIENCE (for testing admin moderation workflow!)
      {
        hostId: hostAarav._id,
        externalId: "EXP-PENDING-001",
        title: "Sarkhej Roza Sunset Architecture & Sufi Heritage Walk",
        summary: "A newly submitted tour exploring Ahmedabad's 'Acropolis' at golden hour.",
        description:
          "Submitted for review by Aarav Mehta: Explore the breathtaking synthesis of Islamic and Hindu architectural motifs at Sarkhej Roza, once described by Le Corbusier as an architectural wonder.",
        category: "culture-heritage",
        experienceType: "guided-experience",
        tags: ["ahmedabad", "sarkhej", "sufi", "sunset", "architecture"],
        city: "Ahmedabad",
        destinationId: "ahmedabad",
        destinationName: "Ahmedabad",
        locationId: "geonames:1279233",
        neighbourhood: "Sarkhej",
        approximateAddress: "Sarkhej Roza, Post Makarba, Ahmedabad",
        meetingPoint: "Sarkhej Roza Water Pavilion",
        price: 20,
        currency: "USD",
        priceUnit: "per person",
        durationMinutes: 120,
        minGroupSize: 1,
        maxGroupSize: 10,
        images: [
          "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=1200",
        ],
        media: [],
        inclusions: ["Guided commentary", "Evening herbal tea"],
        exclusions: ["Camera fee at monument"],
        status: "pending",
        source: "Local Insider Submission",
        isDemo: false,
      },
    ];

    const createdExperiences = await Experience.insertMany(experiences);
    console.log(`[AVERRA Seed] Created ${createdExperiences.length} experiences.`);

    // 6. Seed Guidebooks
    console.log("[AVERRA Seed] Seeding Destination Guidebooks...");
    const guidebooks = [
      {
        id: "GB-AMD-001",
        destinationId: "ahmedabad",
        title: "Ahmedabad Walled City Pocket Guide",
        author: "Aarav Mehta & AVERRA Heritage Team",
        version: "1.0-verified",
        sections: [
          {
            title: "Navigating the Historic Pols",
            content: "The walled city consists of over 600 self-contained pols. Narrow streets stay remarkably cool even in summer. Walk or hire an auto-rickshaw; large cars cannot enter the core old city.",
          },
          {
            title: "Local Etiquette & Heritage Respect",
            content: "Remove shoes when entering havelis, stepwells, or temples. Seek verbal permission before photographing residents sitting on otlas (front verandas).",
          },
          {
            title: "Culinary Highlights & Night Markets",
            content: "Gujarati snacks (farsan) like khaman, khandvi, and fafda are best sampled between 7:30 and 10:00 AM. For late-night street dining, visit Manek Chowk after 9:30 PM.",
          },
          {
            title: "Safety & Emergency Information",
            content: "Police emergency dial 112. Major hospitals include VS Hospital and Civil Hospital. Emergency ambulance dial 108.",
          },
        ],
        source: "AVERRA Verified Guidebook",
        isDemo: false,
      },
      {
        id: "GB-JPR-001",
        destinationId: "jaipur",
        title: "Jaipur Pink City Craft & Culture Guide",
        author: "Priya Sharma & AVERRA Craft Guild",
        version: "1.0-verified",
        sections: [
          {
            title: "Discovering Artisan Quarters",
            content: "Head to Sanganer for paper-making and block prints, Johari Bazaar for silver enamel work, and Khazane Walon Ka Rasta for traditional stone sculptors.",
          },
          {
            title: "Cultural Etiquette",
            content: "Modest dress covering shoulders and knees is appreciated when visiting temples and active artisan quarters.",
          },
        ],
        source: "AVERRA Verified Guidebook",
        isDemo: false,
      },
      {
        id: "GB-UDR-001",
        destinationId: "udaipur",
        title: "Udaipur Lake & Miniature Art Guide",
        author: "Vikram Singh & AVERRA Heritage Team",
        version: "1.0-verified",
        sections: [
          {
            title: "Ghats & Sunset Points",
            content: "Ambrai Ghat across from the City Palace offers the classic sunset reflection view. Morning walks along Gangaur Ghat are quiet and spiritual.",
          },
          {
            title: "Authentic Miniature Art Guide",
            content: "Genuine Mewar miniature paintings use natural mineral and vegetable colours on old paper or silk. Inspect for single-hair brush details.",
          },
        ],
        source: "AVERRA Verified Guidebook",
        isDemo: false,
      },
      {
        id: "DEMO-BOOK-001",
        destinationId: "DEMO-DEST-001",
        title: "Demo City Pocket Guide",
        author: "AVERRA Demo Content Team",
        version: "0.1-demo",
        sections: [
          {
            title: "Getting around",
            content: "Demo placeholder. Replace with locally verified transport guidance.",
          },
          {
            title: "Local etiquette",
            content: "Demo placeholder. Replace with locally verified cultural information.",
          },
        ],
        source: "Synthetic demo fixture",
        isDemo: true,
      },
    ];
    await Guidebook.insertMany(guidebooks);

    // 7. Seed Bookings
    console.log("[AVERRA Seed] Seeding Initial Bookings...");
    const ahmedabadWalk = createdExperiences.find((e) => e.externalId === "EXP-AMD-001");
    const jaipurWorkshop = createdExperiences.find((e) => e.externalId === "EXP-JPR-001");

    const futureDate1 = new Date();
    futureDate1.setDate(futureDate1.getDate() + 5);

    const futureDate2 = new Date();
    futureDate2.setDate(futureDate2.getDate() + 10);

    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 7);

    const bookings = [
      {
        touristId: tourist._id,
        hostId: hostAarav._id,
        experienceId: ahmedabadWalk._id,
        requestedDate: futureDate1,
        partySize: 2,
        totalPrice: 36,
        currency: "USD",
        message: "Looking forward to learning about the pol haveli architecture!",
        status: "accepted",
        hostResponse: "Delighted to host you, Rohan! See you at Kalupur gate.",
      },
      {
        touristId: tourist._id,
        hostId: hostPriya._id,
        experienceId: jaipurWorkshop._id,
        requestedDate: futureDate2,
        partySize: 1,
        totalPrice: 35,
        currency: "USD",
        message: "Interested in the natural indigo dyeing process.",
        status: "pending",
      },
      {
        touristId: tourist._id,
        hostId: hostAarav._id,
        experienceId: ahmedabadWalk._id,
        requestedDate: pastDate,
        partySize: 2,
        totalPrice: 36,
        currency: "USD",
        status: "completed",
        hostResponse: "Tour completed.",
      },
    ];
    await Booking.insertMany(bookings);

    // 8. Seed Genuine Review (from completed booking)
    console.log("[AVERRA Seed] Seeding Genuine Reviews...");
    await Review.create({
      experienceId: ahmedabadWalk._id,
      touristId: tourist._id,
      reviewerDisplayName: "Rohan Desai",
      rating: 5,
      reviewText:
        "An unforgettable morning walk. Aarav is a fountain of knowledge on Ahmedabad's vernacular wooden architecture and pol communities. The haveli courtyard breakfast was extraordinary.",
      status: "approved",
      isDemo: false,
    });

    // 9. Seed Favourites
    console.log("[AVERRA Seed] Seeding Favourites...");
    await Favourite.create({
      userId: tourist._id,
      experienceId: ahmedabadWalk._id,
    });
    await Favourite.create({
      userId: tourist._id,
      experienceId: jaipurWorkshop._id,
    });

    // 10. Seed Itinerary (Trip Plan)
    console.log("[AVERRA Seed] Seeding Itinerary...");
    await Itinerary.create({
      userId: tourist._id,
      name: "Heritage & Craft Discovery Trail",
      city: "Ahmedabad & Jaipur",
      startDate: futureDate1,
      endDate: futureDate2,
      items: [
        {
          experienceId: ahmedabadWalk._id,
          date: futureDate1,
          dayIndex: 1,
          order: 1,
        },
        {
          experienceId: jaipurWorkshop._id,
          date: futureDate2,
          dayIndex: 2,
          order: 1,
        },
      ],
    });

    // 11. Seed Notifications
    console.log("[AVERRA Seed] Seeding Notifications...");
    await Notification.create({
      userId: tourist._id,
      actorId: hostAarav._id,
      type: "booking",
      content: 'Your booking request for "Old Ahmedabad Pol & Haveli Heritage Walk" was confirmed by Aarav Mehta.',
      relatedContent: { experienceId: ahmedabadWalk._id },
      read: false,
    });
    await Notification.create({
      userId: hostAarav._id,
      actorId: tourist._id,
      type: "booking",
      content: 'Rohan Desai requested a booking for "Old Ahmedabad Pol & Haveli Heritage Walk".',
      relatedContent: { experienceId: ahmedabadWalk._id },
      read: true,
    });
    await Notification.create({
      userId: hostAarav._id,
      actorId: null,
      type: "moderation",
      content: 'Your listing "Sarkhej Roza Sunset Architecture" is pending administrator review.',
      relatedContent: {},
      read: false,
    });

    console.log("==========================================");
    console.log(" AVERRA DATABASE SEED COMPLETED SUCCESSFULLY! ");
    console.log("==========================================");
    console.log("Accounts ready for testing:");
    console.log("  • Admin:   admin@averra.com / Admin123!");
    console.log("  • Insider: aarav@averra.com / Host123! (Ahmedabad)");
    console.log("  • Insider: priya@averra.com / Host123! (Jaipur)");
    console.log("  • Insider: vikram@averra.com / Host123! (Udaipur)");
    console.log("  • Tourist: tourist@averra.com / Tourist123!");
    console.log("  • Tourist: alex@averra.com / Tourist123!");
    console.log("==========================================");

    if (process.argv[1] && process.argv[1].endsWith("seed.js")) {
      process.exit(0);
    }
  } catch (error) {
    console.error("[AVERRA Seed] ERROR:", error);
    if (process.argv[1] && process.argv[1].endsWith("seed.js")) {
      process.exit(1);
    }
    throw error;
  }
};

if (process.argv[1] && process.argv[1].endsWith("seed.js")) {
  seedDatabase();
}
