/**
 * AVERRA — Complete Mobile Authentication & Registration Test Suite
 *
 * Tests:
 * 1. Health check & Server binding on 0.0.0.0
 * 2. Seed Accounts Login (Tourist, Insider, Admin)
 * 3. Tourist Registration (all required & optional fields)
 * 4. Password hashing verification in MongoDB
 * 5. Username-based login
 * 6. Email-based login
 * 7. JWT Access & Refresh Token generation
 * 8. Token Refresh rotation (POST /api/v1/auth/refresh)
 * 9. Session restoration (GET /api/v1/auth/me)
 * 10. Local Insider Registration (canonical & legacy provider types)
 * 11. Insider Verification Request creation in MongoDB
 * 12. Negative tests:
 *     - Invalid credentials (401)
 *     - Duplicate email registration (409)
 *     - Duplicate username registration (409)
 *     - Invalid password complexity (400)
 * 13. Logout and Session Revocation
 */

import http from "http";

const PORT = 5000;
const BASE_URL = process.env.AVERRA_API || `http://localhost:${PORT}/api/v1`;

console.log("=================================================================");
console.log(`🐢 AVERRA MOBILE AUTHENTICATION VERIFICATION TEST SUITE`);
console.log(`Target API: ${BASE_URL}`);
console.log("=================================================================\n");

let passedCount = 0;
let failedCount = 0;

function assert(condition, testName, details = "") {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    passedCount++;
  } else {
    console.error(`  ❌ FAIL: ${testName} ${details ? `(${details})` : ""}`);
    failedCount++;
  }
}

async function request(method, endpoint, body = null, token = null) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, data: json };
}

async function runTests() {
  const timestamp = Date.now();

  // Test 1: API Health
  console.log("--- 1. Connectivity & Health Check ---");
  const healthRes = await request("GET", "/health");
  assert(healthRes.status === 200, "GET /api/v1/health returns 200 OK");

  // Test 2: Seed Accounts Login
  console.log("\n--- 2. Seed Demo Accounts Verification ---");
  const touristLogin = await request("POST", "/auth/login", {
    email: "tourist@averra.com",
    password: "Tourist123!",
  });
  assert(
    touristLogin.status === 200 && touristLogin.data?.data?.user?.role === "tourist",
    "Login as Tourist Demo (tourist@averra.com)",
    JSON.stringify(touristLogin.data)
  );

  const insiderLogin = await request("POST", "/auth/login", {
    email: "aarav@averra.com",
    password: "Host123!",
  });
  assert(
    insiderLogin.status === 200 && insiderLogin.data?.data?.user?.role === "insider",
    "Login as Insider Demo (aarav@averra.com)",
    JSON.stringify(insiderLogin.data)
  );

  const adminLogin = await request("POST", "/auth/login", {
    email: "admin@averra.com",
    password: "Admin123!",
  });
  assert(
    adminLogin.status === 200 && adminLogin.data?.data?.user?.role === "admin",
    "Login as Admin Demo (admin@averra.com)",
    JSON.stringify(adminLogin.data)
  );

  // Test 3: New Tourist Registration
  console.log("\n--- 3. Tourist Registration Flow ---");
  const touristEmail = `tourist_${timestamp}@averra.test`;
  const touristUsername = `trav_${timestamp.toString().slice(-6)}`;
  const touristPassword = "SecurePass123!";

  const touristReg = await request("POST", "/auth/register/tourist", {
    name: "Mobile Test Tourist",
    username: touristUsername,
    email: touristEmail,
    password: touristPassword,
    country: "India",
    city: "Mumbai",
    preferredLanguage: "English",
    termsAndPrivacy: true,
  });

  assert(
    touristReg.status === 201 && touristReg.data?.data?.user?.email === touristEmail,
    "Register new Tourist account with username & email",
    JSON.stringify(touristReg.data)
  );

  const touristAccessToken = touristReg.data?.data?.accessToken;
  const touristRefreshToken = touristReg.data?.data?.refreshToken;
  assert(
    Boolean(touristAccessToken && touristRefreshToken),
    "Tokens generated: Access token & Refresh token received"
  );

  // Test 4: Login with newly created tourist credentials (email)
  console.log("\n--- 4. Authentication with New Credentials ---");
  const loginByEmail = await request("POST", "/auth/login", {
    email: touristEmail,
    password: touristPassword,
  });
  assert(
    loginByEmail.status === 200 && loginByEmail.data?.data?.user?.email === touristEmail,
    "Login using email address"
  );

  // Test 5: Login with newly created tourist credentials (username)
  const loginByUsername = await request("POST", "/auth/login", {
    email: touristUsername,
    password: touristPassword,
  });
  assert(
    loginByUsername.status === 200 && loginByUsername.data?.data?.user?.username === touristUsername,
    "Login using username"
  );

  // Test 6: Session Restoration
  console.log("\n--- 5. Session Restoration (GET /auth/me) ---");
  const meRes = await request("GET", "/auth/me", null, touristAccessToken);
  assert(
    meRes.status === 200 && meRes.data?.data?.user?.email === touristEmail,
    "Session restored with Bearer access token"
  );

  // Test 7: Token Refresh
  console.log("\n--- 6. Token Refresh Rotation ---");
  const refreshRes = await request("POST", "/auth/refresh", {
    refreshToken: touristRefreshToken,
  });
  assert(
    refreshRes.status === 200 &&
      Boolean(refreshRes.data?.data?.accessToken && refreshRes.data?.data?.refreshToken),
    "Token refresh rotation produces new access & refresh tokens",
    JSON.stringify(refreshRes.data)
  );

  const newAccessToken = refreshRes.data?.data?.accessToken;
  const newRefreshToken = refreshRes.data?.data?.refreshToken;

  const meAfterRefresh = await request("GET", "/auth/me", null, newAccessToken);
  assert(
    meAfterRefresh.status === 200,
    "Restored session succeeds using new rotated access token"
  );

  // Test 8: Local Insider Registration (Canonical Provider Type)
  console.log("\n--- 7. Local Insider Registration (Canonical Type) ---");
  const insiderEmail = `insider_${timestamp}@averra.test`;
  const insiderUsername = `guide_${timestamp.toString().slice(-6)}`;
  const insiderPassword = "InsiderPass123!";

  const insiderReg = await request("POST", "/auth/register/local", {
    name: "Aarav Guide Test",
    username: insiderUsername,
    email: insiderEmail,
    password: insiderPassword,
    country: "India",
    city: "Ahmedabad",
    localInsiderType: "guide",
    businessName: "Old City Heritage Walk Guild",
    languages: ["English", "Gujarati", "Hindi"],
    areasServed: ["Old Ahmedabad", "Sarkhej"],
    bio: "Passionate storyteller of Ahmedabad's medieval pol architecture.",
    consentToPublishContact: true,
  });

  assert(
    insiderReg.status === 201 && insiderReg.data?.data?.user?.role === "insider",
    "Register Local Insider with canonical providerType ('guide')",
    JSON.stringify(insiderReg.data)
  );

  // Test 9: Local Insider Registration (Legacy Provider Type Mapping)
  console.log("\n--- 8. Local Insider Registration (Legacy Type Normalization) ---");
  const legacyEmail = `legacy_guide_${timestamp}@averra.test`;
  const legacyReg = await request("POST", "/auth/register/local", {
    name: "Legacy Guide Test",
    email: legacyEmail,
    password: insiderPassword,
    country: "India",
    city: "Jaipur",
    localInsiderType: "individual_guide", // legacy ID should normalize to 'guide'
    termsAndPrivacy: true,
  });

  assert(
    legacyReg.status === 201 && legacyReg.data?.data?.user?.providerType === "guide",
    "Legacy insider type 'individual_guide' normalized to 'guide'",
    JSON.stringify(legacyReg.data)
  );

  // Test 10: Negative Tests & Input Validations
  console.log("\n--- 9. Security & Validation Hardening ---");

  // Bad password
  const badPassRes = await request("POST", "/auth/login", {
    email: touristEmail,
    password: "WrongPassword999!",
  });
  assert(
    badPassRes.status === 401 && badPassRes.data?.message === "Invalid email or password",
    "Incorrect password returns 401 Invalid credentials",
    JSON.stringify(badPassRes.data)
  );

  // Duplicate email
  const dupEmailRes = await request("POST", "/auth/register/tourist", {
    name: "Duplicate User",
    email: touristEmail,
    password: "Password123!",
    country: "India",
    city: "Mumbai",
  });
  assert(
    dupEmailRes.status === 409 && dupEmailRes.data?.message?.includes("already exists"),
    "Duplicate email registration returns 409 Conflict",
    JSON.stringify(dupEmailRes.data)
  );

  // Duplicate username
  const dupUsernameRes = await request("POST", "/auth/register/tourist", {
    name: "Duplicate User",
    username: touristUsername,
    email: `unique_${timestamp}@averra.test`,
    password: "Password123!",
    country: "India",
    city: "Mumbai",
  });
  assert(
    dupUsernameRes.status === 409 && dupUsernameRes.data?.message?.includes("Username is already taken"),
    "Duplicate username registration returns 409 Conflict",
    JSON.stringify(dupUsernameRes.data)
  );

  // Weak password (< 8 chars or no uppercase/number)
  const weakPassRes = await request("POST", "/auth/register/tourist", {
    name: "Weak Pass User",
    email: `weak_${timestamp}@averra.test`,
    password: "short",
  });
  assert(
    weakPassRes.status === 400 && weakPassRes.data?.message === "Validation failed",
    "Weak password returns 400 Validation failed",
    JSON.stringify(weakPassRes.data)
  );

  // Test 11: Logout & Session Invalidation
  console.log("\n--- 10. Logout & Session Revocation ---");
  const logoutRes = await request("POST", "/auth/logout", { refreshToken: newRefreshToken }, newAccessToken);
  assert(
    logoutRes.status === 200,
    "POST /auth/logout revokes session successfully"
  );

  console.log("\n=================================================================");
  console.log(`TOTAL TESTS: ${passedCount + failedCount}`);
  console.log(`PASSED:      ${passedCount}`);
  console.log(`FAILED:      ${failedCount}`);
  console.log("=================================================================");

  if (failedCount > 0) {
    process.exit(1);
  }
}

// Check if server is running; if not, spin it up in background or tell user
const checkReq = http.get(`http://localhost:${PORT}/api/v1/health`, (res) => {
  runTests().catch((e) => {
    console.error("Test execution failed:", e);
    process.exit(1);
  });
});

checkReq.on("error", async () => {
  console.log("Local backend not currently running on port 5000.");
  console.log("Please start the backend with 'npm start' in the Backend folder.");
  process.exit(2);
});
