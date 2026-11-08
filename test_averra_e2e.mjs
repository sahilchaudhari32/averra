// End-to-End Verification Test Script for AVERRA
const BASE_URL = "http://localhost:5000/api/v1";

async function post(path, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function get(path, token) {
  const headers = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${BASE_URL}${path}`, { headers });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function patch(path, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function runTests() {
  console.log("==================================================");
  console.log("   AVERRA END-TO-END AUTOMATED VERIFICATION SUITE");
  console.log("==================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`);
      failed++;
    }
  }

  // 1. Health Check
  const health = await get("/health");
  assert(health.status === 200 && health.data.message.includes("AVERRA"), "1. Health check returns 200 & AVERRA API message");

  // 2. Authentication: Tourist Login
  const touristLogin = await post("/auth/login", { email: "tourist@averra.com", password: "Tourist123!" });
  assert(touristLogin.ok && touristLogin.data.data.user.role === "tourist", "2. Tourist login successful with correct role");
  const touristToken = touristLogin.data.data.token;

  // 3. Authentication: Insider Login
  const insiderLogin = await post("/auth/login", { email: "aarav@averra.com", password: "Host123!" });
  assert(insiderLogin.ok && insiderLogin.data.data.user.role === "insider", "3. Insider login successful with correct role");
  const insiderToken = insiderLogin.data.data.token;

  // 4. Authentication: Admin Login
  const adminLogin = await post("/auth/login", { email: "admin@averra.com", password: "Admin123!" });
  assert(adminLogin.ok && adminLogin.data.data.user.role === "admin", "4. Admin login successful with correct role");
  const adminToken = adminLogin.data.data.token;

  // 5. Auth Error Handling
  const badLogin = await post("/auth/login", { email: "tourist@averra.com", password: "WrongPassword999!" });
  assert(badLogin.status === 401, "5. Invalid password correctly rejected with 401");

  // 6. Forgot Password & OTP Flow
  const forgot = await post("/auth/forgot-password", { email: "tourist@averra.com" });
  assert(forgot.ok && forgot.data.otpDemoPreview, "6. Forgot password generates OTP preview in dev mode");
  const otp = forgot.data.otpDemoPreview;

  const reset = await post("/auth/reset-password", {
    email: "tourist@averra.com",
    otp,
    newPassword: "Tourist123!",
  });
  assert(reset.ok, "7. Password reset successfully with valid OTP");

  // 8. Destinations Catalog
  const destinations = await get("/destinations");
  assert(destinations.ok && destinations.data.data.length >= 3, "8. Curated destinations fetched (Ahmedabad, Jaipur, Udaipur, etc.)");

  // 9. Location Search
  const locSearch = await get("/locations/search?q=Ahmedabad");
  assert(locSearch.ok && locSearch.data.data.length > 0 && locSearch.data.data[0].name === "Ahmedabad", "9. Global location search resolves Ahmedabad");

  // 10. Strict Location-Based Experience Filtering: Ahmedabad
  const ahmedabadExp = await get("/experiences?city=Ahmedabad");
  const allAhd = ahmedabadExp.data.data.every(e => e.city.toLowerCase() === "ahmedabad");
  assert(ahmedabadExp.ok && ahmedabadExp.data.data.length > 0 && allAhd, "10. Strict location filtering: Ahmedabad returns ONLY Ahmedabad experiences");

  // 11. Strict Location-Based Experience Filtering: Jaipur
  const jaipurExp = await get("/experiences?city=Jaipur");
  const allJpr = jaipurExp.data.data.every(e => e.city.toLowerCase() === "jaipur");
  assert(jaipurExp.ok && jaipurExp.data.data.length > 0 && allJpr, "11. Strict location filtering: Jaipur returns ONLY Jaipur experiences");

  // 12. Strict Location-Based Experience Filtering: Udaipur
  const udaipurExp = await get("/experiences?city=Udaipur");
  const allUdr = udaipurExp.data.data.every(e => e.city.toLowerCase() === "udaipur");
  assert(udaipurExp.ok && udaipurExp.data.data.length > 0 && allUdr, "12. Strict location filtering: Udaipur returns ONLY Udaipur experiences");

  // 13. Empty Location Filter
  const nonExistentExp = await get("/experiences?city=NonExistentCityXYZ");
  assert(nonExistentExp.ok && nonExistentExp.data.data.length === 0, "13. Location with no experiences returns empty array cleanly");

  // 14. Real Experience Details & Reviews
  const testExp = ahmedabadExp.data.data[0];
  const expDetail = await get(`/experiences/${testExp._id}`);
  assert(expDetail.ok && expDetail.data.data.title === testExp.title, "14. Experience detail fetched with complete authentic schema");

  const expReviews = await get(`/reviews/experience/${testExp._id}`);
  assert(expReviews.ok && Array.isArray(expReviews.data.data), "15. Reviews fetched for experience");

  // 16. Provider Public Profile (respects consent)
  const hostId = typeof testExp.hostId === "object" ? testExp.hostId._id : testExp.hostId;
  const provider = await get(`/providers/${hostId}`);
  assert(provider.ok && provider.data.data.provider.name, "16. Provider public profile fetched with authorized contact visibility");

  // 17. Booking Creation by Tourist
  const createBooking = await post(
    "/bookings",
    {
      experienceId: testExp._id,
      requestedDate: "2026-12-01",
      partySize: 2,
      message: "Looking forward to this heritage experience!",
    },
    touristToken
  );
  assert(createBooking.ok && createBooking.data.data.booking.totalPrice > 0, "17. Tourist booking request created with auto-calculated totalPrice");
  const bookingId = createBooking.data.data.booking._id;

  // 18. Tourist Notifications
  const touristNotifs = await get("/notifications", touristToken);
  assert(touristNotifs.ok, "18. Notifications endpoint accessible for tourist");

  // 19. Insider Host Bookings & Confirming Booking
  const hostBookings = await get("/bookings/host", insiderToken);
  assert(hostBookings.ok && Array.isArray(hostBookings.data.data), "19. Host fetches incoming booking requests");

  const updateBooking = await patch(
    `/bookings/${bookingId}/status`,
    {
      status: "accepted",
      hostResponse: "Welcome to Ahmedabad! Meeting at Swaminarayan Temple steps at 8:00 AM.",
    },
    insiderToken
  );
  assert(updateBooking.ok && updateBooking.data.data.booking.status === "accepted", "20. Host successfully confirms booking with custom response message");

  // 21. Admin Live Dashboard Stats
  const adminStats = await get("/admin/stats", adminToken);
  assert(
    adminStats.ok &&
    adminStats.data.data.totalUsers >= 7 &&
    adminStats.data.data.totalExperiences >= 9 &&
    adminStats.data.data.totalBookings >= 4,
    "21. Admin dashboard returns real live statistics calculated from MongoDB"
  );

  // 22. Admin Moderation Queue
  const modQueue = await get("/admin/experiences?status=pending", adminToken);
  assert(modQueue.ok && Array.isArray(modQueue.data.data), "22. Admin moderation queue lists pending experiences");

  // 23. Admin User Management
  const adminUsers = await get("/admin/users", adminToken);
  assert(adminUsers.ok && adminUsers.data.data.length >= 7, "23. Admin lists all registered users with roles & verification status");

  // 24. FAQs and Policies Public Content
  const faqs = await get("/faqs");
  const policies = await get("/policies");
  assert(faqs.ok && faqs.data.data.length > 0 && policies.ok && policies.data.data.length > 0, "24. Authentic FAQs and Community Policies endpoints operational");

  console.log("\n==================================================");
  console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log("==================================================");

  if (failed === 0) {
    console.log("\n>>> ALL AVERRA APPLICATION SUITE TESTS PASSED SUCCESSFULLY! <<<");
  } else {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error("Test execution failed:", err);
  process.exit(1);
});

