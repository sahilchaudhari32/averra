import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/user.model.js";
import Experience from "../models/experience.model.js";

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    // Clear existing data
    await User.deleteMany({});
    await Experience.deleteMany({});

    // Create demo users
    const admin = await User.create({
      name: "Platform Admin",
      email: "admin@locallens.demo",
      passwordHash: await (await import("bcryptjs")).default.hash("Admin123!", 10),
      role: "admin",
      bio: "LocalLens platform administrator",
      status: "active",
    });

    const host = await User.create({
      name: "Maria Sanchez",
      email: "maria@locallens.demo",
      passwordHash: await (await import("bcryptjs")).default.hash("Host123!", 10),
      role: "insider",
      bio: "Born and raised in Barcelona. I love showing travellers the hidden corners of my city.",
      avatarUrl: "",
      interests: ["culture", "food", "neighbourhood"],
      homeCity: "Barcelona",
      status: "active",
    });

    const tourist = await User.create({
      name: "Alex Rivera",
      email: "alex@locallens.demo",
      passwordHash: await (await import("bcryptjs")).default.hash("Tourist123!", 10),
      role: "tourist",
      bio: "Traveller seeking authentic local experiences beyond tourist traps.",
      avatarUrl: "",
      interests: ["culture", "food", "adventure"],
      homeCity: "Lisbon",
      status: "active",
    });

    const host2 = await User.create({
      name: "James Chen",
      email: "james@locallens.demo",
      passwordHash: await (await import("bcryptjs")).default.hash("Host123!", 10),
      role: "insider",
      bio: "Tokyo local. Foodie and neighbourhood explorer.",
      avatarUrl: "",
      interests: ["food", "neighbourhood"],
      homeCity: "Tokyo",
      status: "active",
    });

    const tourist2 = await User.create({
      name: "Samira Patel",
      email: "samira@locallens.demo",
      passwordHash: await (await import("bcryptjs")).default.hash("Tourist123!", 10),
      role: "tourist",
      bio: "Exploring the world one hidden gem at a time.",
      avatarUrl: "",
      interests: ["culture", "workshop"],
      homeCity: "London",
      status: "active",
    });

    // Create demo experiences
    const experiences = [
      {
        hostId: host._id,
        title: "Hidden Tapas Crawl in El Born",
        summary: "Discover Barcelona's best-kept secret tapas spots away from Las Ramblas.",
        description:
          "Join Maria for an evening through El Born's narrow medieval streets. We'll visit three family-run tapas bars that most tourists never find, sampling authentic Catalan pintxos and local wines. Includes stories about the neighbourhood's history and traditions.",
        category: "food",
        tags: ["tapas", "barcelona", "evening", "walking"],
        city: "Barcelona",
        neighbourhood: "El Born",
        approximateAddress: "Carrer de Montcada, El Born, Barcelona",
        price: 45,
        currency: "EUR",
        durationMinutes: 180,
        minGroupSize: 2,
        maxGroupSize: 8,
        images: [
          "https://images.unsplash.com/photo-1534426002176-77115e89c37f?w=800",
          "https://images.unsplash.com/photo-1528178224027-e6751d758835?w=800",
        ],
        inclusions: ["3 tapas tastings", "1 glass of local wine", "English-speaking guide"],
        requirements: ["Comfortable walking shoes", "Must be 18+ for wine tasting"],
        status: "approved",
      },
      {
        hostId: host._id,
        title: "Gothic Quarter Night Photography Walk",
        summary: "Capture the moody atmosphere of Barcelona's Gothic Quarter after dark.",
        description:
          "A guided photography walk through the atmospheric Gothic Quarter. Learn low-light photography techniques while capturing the illuminated medieval architecture, hidden squares, and quiet alleys.",
        category: "culture",
        tags: ["photography", "barcelona", "night", "walking"],
        city: "Barcelona",
        neighbourhood: "Gothic Quarter",
        approximateAddress: "Plaça de Sant Jaume, Gothic Quarter, Barcelona",
        price: 55,
        currency: "EUR",
        durationMinutes: 150,
        minGroupSize: 1,
        maxGroupSize: 6,
        images: [
          "https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=800",
        ],
        inclusions: ["Photography tips", "Route map", "Digital photo guide"],
        requirements: ["Camera or smartphone", "Tripod recommended"],
        status: "approved",
      },
      {
        hostId: host2._id,
        title: "Back-Alley Izakaya Tour in Tokyo",
        summary: "Explore Tokyo's secret izakaya alleyways with a local foodie.",
        description:
          "James takes you through the narrow yokocho alleys of Tokyo, visiting three traditional izakayas where locals eat and drink. Try yakitori, yakiton, and seasonal small plates while learning about Japanese drinking culture.",
        category: "food",
        tags: ["tokyo", "izakaya", "food", "nightlife"],
        city: "Tokyo",
        neighbourhood: "Shinjuku",
        approximateAddress: "Omoide Yokocho, Shinjuku, Tokyo",
        price: 60,
        currency: "USD",
        durationMinutes: 210,
        minGroupSize: 2,
        maxGroupSize: 6,
        images: [
          "https://images.unsplash.com/photo-1570067518867-0b3ae10106b3?w=800",
        ],
        inclusions: ["5 food tastings", "1 drink", "English-speaking guide"],
        requirements: ["Must be 20+ for alcohol"],
        status: "approved",
      },
      {
        hostId: host2._id,
        title: "Traditional Calligraphy Workshop",
        summary: "Learn Japanese shodo calligraphy from a local artist in Asakusa.",
        description:
          "A hands-on calligraphy workshop in a traditional Asakusa studio. Learn the basics of shodo, including brush handling, stroke order, and creating your own kanji artwork to take home.",
        category: "workshop",
        tags: ["tokyo", "calligraphy", "workshop", "culture"],
        city: "Tokyo",
        neighbourhood: "Asakusa",
        approximateAddress: "Asakusa, Taito City, Tokyo",
        price: 40,
        currency: "USD",
        durationMinutes: 120,
        minGroupSize: 1,
        maxGroupSize: 4,
        images: [
          "https://images.unsplash.com/photo-1579783902242-f9a994702cb5?w=800",
        ],
        inclusions: ["Calligraphy set", "Your artwork to take home", "Green tea"],
        requirements: [],
        status: "approved",
      },
      {
        hostId: host._id,
        title: "Street Art & Graffiti Tour",
        summary: "Explore Barcelona's vibrant street art scene in Poblenou.",
        description:
          "Discover the colourful murals and graffiti of Poblenou, Barcelona's former industrial district turned creative hub. Learn about the artists, techniques, and stories behind the street art.",
        category: "culture",
        tags: ["barcelona", "street-art", "poblenou", "walking"],
        city: "Barcelona",
        neighbourhood: "Poblenou",
        approximateAddress: "Passeig del Poblenou, Barcelona",
        price: 35,
        currency: "EUR",
        durationMinutes: 120,
        minGroupSize: 2,
        maxGroupSize: 10,
        images: [
          "https://images.unsplash.com/photo-1531483656779-e60f1841b390?w=800",
        ],
        inclusions: ["Guide", "Digital street art map"],
        requirements: ["Comfortable walking shoes"],
        status: "pending",
      },
      {
        hostId: host._id,
        title: "Medieval Girona Day Trip",
        summary: "Explore the perfectly preserved medieval city of Girona from Barcelona.",
        description:
          "A guided day trip to Girona, one of Spain's best-preserved medieval cities. Walk the ancient city walls, visit the Jewish Quarter, and see the famous cathedral. Includes round-trip train tickets.",
        category: "culture",
        tags: ["girona", "medieval", "day-trip", "barcelona"],
        city: "Girona",
        neighbourhood: "Old Town",
        approximateAddress: "Carrer de la Força, Girona",
        price: 85,
        currency: "EUR",
        durationMinutes: 480,
        minGroupSize: 2,
        maxGroupSize: 8,
        images: [
          "https://images.unsplash.com/photo-1525107211042-f5e9518435c8?w=800",
        ],
        inclusions: ["Round-trip train tickets", "Walking tour", "Entry to cathedral"],
        requirements: ["Comfortable shoes", "Passport or ID"],
        status: "rejected",
        rejectionReason: "Needs clearer pricing breakdown and duration details",
      },
    ];

    await Experience.insertMany(experiences);

    console.log("✅ Seeded successfully");
    console.log("Demo accounts:");
    console.log("  Admin:    admin@locallens.demo / Admin123!");
    console.log("  Host:     maria@locallens.demo / Host123!");
    console.log("  Host 2:   james@locallens.demo / Host123!");
    console.log("  Tourist:  alex@locallens.demo / Tourist123!");
    console.log("  Tourist2: samira@locallens.demo / Tourist123!");

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
};

seedData();
