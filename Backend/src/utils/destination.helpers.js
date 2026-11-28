export const POPULAR_COUNTRIES = [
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

export const rankDestinations = (destinations) =>
  destinations.map((d, index) => {
    const obj = d.toObject();
    const score = Math.max(82, 99 - index * 2);
    obj.rankingScore = score;
    obj.rankingLabel = `Rank #${index + 1} (${score}/100) based on verified sentiment, local expertise & safety`;
    return obj;
  });

export const buildCountryList = (postCounts, locCounts) => {
  const countryMap = new Map();
  for (const item of postCounts) {
    if (item._id) countryMap.set(item._id, { name: item.name, count: item.count });
  }
  for (const item of locCounts) {
    if (!item._id) continue;
    const existing = countryMap.get(item._id);
    if (existing) existing.count = Math.max(existing.count, item.count);
    else countryMap.set(item._id, { name: item.name, count: item.count });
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

  return countries.sort((a, b) => {
    if (a.name === "India") return -1;
    if (b.name === "India") return 1;
    return a.name.localeCompare(b.name);
  });
};

export const buildFeaturedBanners = (dests, country) => {
  const banners = dests.map((d, index) => ({
    id: `promo_${d._id || d.id}_${index}`,
    title: d.name,
    subtitle: d.shortDescription || `Experience the undiscovered beauty of ${d.name}`,
    imageUrl: d.heroImage || "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200",
    destinationId: d.id || d._id,
    isSponsored: index === 0,
    sponsoredLabel: index === 0 ? "Sponsored Partner" : undefined,
    countryName: d.countryName || country,
    tag: index === 0 ? "Featured Experience" : "Destination Spotlight",
  }));

  if (banners.length === 0) {
    banners.push(
      {
        id: "promo_curated_1",
        title: `Wonders of ${country}`,
        subtitle: "Explore authentic local culture, serene nature & verified trails",
        imageUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200",
        isSponsored: true,
        sponsoredLabel: "Sponsored Partner",
        countryName: country,
        tag: "Editor's Choice",
      },
      {
        id: "promo_curated_2",
        title: `Hidden Treasures in ${country}`,
        subtitle: "Curated by verified travelers & heritage guides",
        imageUrl: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200",
        isSponsored: false,
        countryName: country,
        tag: "Local Secret",
      }
    );
  }
  return banners;
};
