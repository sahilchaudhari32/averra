import "dotenv/config";
import mongoose from "mongoose";
import http from "http";

import app from "./src/app.js";
import User from "./src/models/user.model.js";
import Session from "./src/models/session.model.js";
import Location from "./src/models/location.model.js";
import Post from "./src/models/post.model.js";
import Comment from "./src/models/comment.model.js";
import Follow from "./src/models/follow.model.js";
import Collection from "./src/models/collection.model.js";
import Conversation from "./src/models/conversation.model.js";
import Message from "./src/models/message.model.js";
import Notification from "./src/models/notification.model.js";

const BASE = "http://localhost:5000/api/v1";
let accessToken = "";
let refreshToken = "";
let touristId = "";
let locationId = "";
let postId = "";
let conversationId = "";
let testResults = [];

async function request(method, path, body, token) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE.replace(/\/$/, "") + path);
    const opts = {
      method,
      headers: { "Content-Type": "application/json" },
    };
    if (token) opts.headers = { ...opts.headers, Authorization: `Bearer ${token}` };
    if (body) opts.headers["Content-Length"] = Buffer.byteLength(JSON.stringify(body));

    const req = http.request(url, opts, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });
    req.on("error", reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function check(name, passed, error) {
  testResults.push({ name, passed, error });
  console.log(`${passed ? "PASS" : "FAIL"}: ${name}${error ? ` - ${error}` : ""}`);
}

async function main() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/averra");

  await Promise.all([
    User.deleteMany({ email: /@testaverra\.com$/ }),
    Post.deleteMany({}),
    Comment.deleteMany({}),
    Follow.deleteMany({}),
    Collection.deleteMany({}),
    Conversation.deleteMany({}),
    Message.deleteMany({}),
    Notification.deleteMany({}),
    Location.deleteMany({ isUserSubmitted: true }),
    Session.deleteMany({}),
  ]);

  console.log("\n=== TESTING AUTHENTICATION ===\n");

  try {
    const res = await request("POST", "/auth/register/tourist", {
      name: "Test Tourist",
      email: "tourist.test@testaverra.com",
      username: "tourist_test",
      password: "TestPass123!",
      country: "India",
      city: "Ahmedabad",
      preferredLanguage: "English",
      termsAndPrivacy: true,
      travelInterests: ["culture", "food"],
    });
    check("Tourist registration", res.status === 201, res.data.message);
    if (res.status === 201) {
      accessToken = res.data.data.accessToken;
      refreshToken = res.data.data.refreshToken;
      touristId = res.data.data.user.userId;
    }
  } catch (e) {
    check("Tourist registration", false, e.message);
  }

  try {
    const res = await request("POST", "/auth/register/local", {
      name: "Test Insider",
      email: "insider.test@testaverra.com",
      username: "insider_test",
      password: "TestPass123!",
      country: "India",
      city: "Ahmedabad",
      localInsiderType: "guide",
      bio: "Local guide",
      languages: ["English", "Hindi"],
      areasServed: ["Old City"],
      experienceCategories: ["culture"],
      consentToPublishContact: true,
    });
    check("Local Insider registration", res.status === 201, res.data.message);
  } catch (e) {
    check("Local Insider registration", false, e.message);
  }

  try {
    const res = await request("POST", "/auth/register/tourist", {
      name: "Duplicate",
      email: "tourist.test@testaverra.com",
      password: "TestPass123!",
      country: "India",
      termsAndPrivacy: true,
    });
    check("Duplicate email rejection", res.status === 409, res.data.message);
  } catch (e) {
    check("Duplicate email rejection", false, e.message);
  }

  try {
    const res = await request("POST", "/auth/login", {
      email: "tourist.test@testaverra.com",
      password: "TestPass123!",
    });
    check("Login", res.status === 200, res.data.message);
    if (res.status === 200) {
      accessToken = res.data.data.accessToken;
      refreshToken = res.data.data.refreshToken;
    }
  } catch (e) {
    check("Login", false, e.message);
  }

  try {
    const res = await request("POST", "/auth/login", {
      email: "tourist.test@testaverra.com",
      password: "WrongPass123!",
    });
    check("Wrong password rejection", res.status === 401, res.data.message);
  } catch (e) {
    check("Wrong password rejection", false, e.message);
  }

  try {
    const res = await request("GET", "/auth/me", undefined, accessToken);
    check("Get profile", res.status === 200, res.data.message);
  } catch (e) {
    check("Get profile", false, e.message);
  }

  try {
    const res = await request("PATCH", "/auth/me", { bio: "Updated bio" }, accessToken);
    check("Update profile", res.status === 200, res.data.message);
  } catch (e) {
    check("Update profile", false, e.message);
  }

  try {
    const res = await request("POST", "/auth/refresh", { refreshToken });
    check("Token refresh", res.status === 200, res.data.message);
    if (res.status === 200) {
      accessToken = res.data.data.accessToken;
      refreshToken = res.data.data.refreshToken;
    }
  } catch (e) {
    check("Token refresh", false, e.message);
  }

  console.log("\n=== TESTING LOCATIONS ===\n");

  try {
    const res = await request("POST", "/locations", {
      name: "Test Hidden Waterfall",
      country: "India",
      stateRegion: "Gujarat",
      city: "Ahmedabad",
      latitude: 23.0225,
      longitude: 72.5714,
      category: "waterfalls",
      description: "A beautiful hidden waterfall",
      locationPrivacy: "public_exact",
    }, accessToken);
    check("Create hidden gem location", res.status === 201, res.data.message);
    if (res.status === 201) {
      locationId = res.data.data.location._id;
    }
  } catch (e) {
    check("Create hidden gem location", false, e.message);
  }

  try {
    const res = await request("GET", "/locations");
    check("Get locations", res.status === 200, res.data.message);
  } catch (e) {
    check("Get locations", false, e.message);
  }

  try {
    const res = await request("GET", `/locations/${locationId}`);
    check("Get location by ID", res.status === 200, res.data.message);
  } catch (e) {
    check("Get location by ID", false, e.message);
  }

  try {
    const res = await request("GET", "/locations/search?query=waterfall");
    check("Search locations", res.status === 200, res.data.message);
  } catch (e) {
    check("Search locations", false, e.message);
  }

  console.log("\n=== TESTING POSTS ===\n");

  try {
    const res = await request("POST", "/posts", {
      title: "Test Post",
      caption: "This is a test post about travel",
      category: "nature",
      destinationName: "Ahmedabad",
      images: [{ url: "https://example.com/image.jpg", publicId: "test_1" }],
      locationPrivacy: "public_exact",
    }, accessToken);
    check("Create post", res.status === 201, res.data.message);
    if (res.status === 201) {
      postId = res.data.data.post._id;
    }
  } catch (e) {
    check("Create post", false, e.message);
  }

  try {
    const res = await request("GET", "/posts");
    check("Get posts", res.status === 200, res.data.message);
  } catch (e) {
    check("Get posts", false, e.message);
  }

  try {
    const res = await request("GET", `/posts/${postId}`);
    check("Get post by ID", res.status === 200, res.data.message);
  } catch (e) {
    check("Get post by ID", false, e.message);
  }

  try {
    const res = await request("POST", `/posts/${postId}/like`, {}, accessToken);
    check("Toggle like", res.status === 200, res.data.message);
  } catch (e) {
    check("Toggle like", false, e.message);
  }

  console.log("\n=== TESTING COMMENTS ===\n");

  try {
    const res = await request("POST", `/comments/posts/${postId}`, {
      content: "Great post!",
    }, accessToken);
    check("Create comment", res.status === 201, res.data.message);
  } catch (e) {
    check("Create comment", false, e.message);
  }

  try {
    const res = await request("GET", `/comments/posts/${postId}`);
    check("Get comments", res.status === 200, res.data.message);
  } catch (e) {
    check("Get comments", false, e.message);
  }

  console.log("\n=== TESTING FOLLOWS ===\n");

  try {
    await request("POST", "/auth/register/tourist", {
      name: "Second User",
      email: "second.user@testaverra.com",
      username: "second_user",
      password: "TestPass123!",
      country: "India",
      termsAndPrivacy: true,
    });
  } catch {}

  let secondToken = "";
let secondUserId = "";
  try {
    const res = await request("POST", "/auth/login", {
      email: "second.user@testaverra.com",
      password: "TestPass123!",
    });
    if (res.status === 200) {
      secondToken = res.data.data.accessToken;
      secondUserId = res.data.data.user.userId;
    }
  } catch {}

  try {
    const res = await request("POST", `/follows/${touristId}/follow`, {}, secondToken);
    check("Follow user", res.status === 200, res.data.message);
  } catch (e) {
    check("Follow user", false, e.message);
  }

  try {
    const res = await request("GET", `/follows/${touristId}/followers`);
    check("Get followers", res.status === 200, res.data.message);
  } catch (e) {
    check("Get followers", false, e.message);
  }

  console.log("\n=== TESTING COLLECTIONS ===\n");

  try {
    const res = await request("POST", "/collections", {
      name: "Test Collection",
      isPublic: false,
    }, accessToken);
    check("Create collection", res.status === 201, res.data.message);
  } catch (e) {
    check("Create collection", false, e.message);
  }

  try {
    const res = await request("GET", "/collections", undefined, accessToken);
    check("Get collections", res.status === 200, res.data.message);
  } catch (e) {
    check("Get collections", false, e.message);
  }

  console.log("\n=== TESTING CONVERSATIONS ===\n");

  try {
    const res = await request("POST", "/conversations", {
      participantIds: [secondUserId],
    }, accessToken);
    check("Create conversation", res.status === 201, res.data.message);
    if (res.status === 201) conversationId = res.data.data.conversation._id;
  } catch (e) {
    check("Create conversation", false, e.message);
  }

  try {
    const res = await request("GET", "/conversations", undefined, accessToken);
    check("Get conversations", res.status === 200, res.data.message);
  } catch (e) {
    check("Get conversations", false, e.message);
  }

  try {
    const res = await request("POST", `/conversations/${conversationId}/messages`, {
      content: "Hello!",
    }, accessToken);
    check("Send message", res.status === 201, res.data.message);
  } catch (e) {
    check("Send message", false, e.message);
  }

  try {
    const res = await request("GET", `/conversations/${conversationId}/messages`, undefined, accessToken);
    check("Get messages", res.status === 200, res.data.message);
  } catch (e) {
    check("Get messages", false, e.message);
  }

  console.log("\n=== TESTING NOTIFICATIONS ===\n");

  try {
    const res = await request("GET", "/notifications", undefined, accessToken);
    check("Get notifications", res.status === 200, res.data.message);
  } catch (e) {
    check("Get notifications", false, e.message);
  }

  try {
    const notifRes = await request("GET", "/notifications", undefined, accessToken);
    if (notifRes.status === 200 && notifRes.data.data.notifications.length > 0) {
      const notifId = notifRes.data.data.notifications[0]._id;
      const res = await request("PATCH", `/notifications/${notifId}/read`, {}, accessToken);
      check("Mark notification as read", res.status === 200, res.data.message);
    } else {
      check("Mark notification as read", true, "No notifications to mark (expected)");
    }
  } catch (e) {
    check("Mark notification as read", false, e.message);
  }

  console.log("\n=== TESTING SESSIONS ===\n");

  try {
    const res = await request("GET", "/auth/sessions", undefined, accessToken);
    check("Get active sessions", res.status === 200, res.data.message);
  } catch (e) {
    check("Get active sessions", false, e.message);
  }

  try {
    const res = await request("POST", "/auth/logout", { refreshToken }, accessToken);
    check("Logout", res.status === 200, res.data.message);
  } catch (e) {
    check("Logout", false, e.message);
  }

  console.log("\n=== TEST RESULTS ===\n");
  const passed = testResults.filter((t) => t.passed).length;
  const failed = testResults.filter((t) => !t.passed).length;
  console.log(`Total: ${testResults.length}, Passed: ${passed}, Failed: ${failed}`);

  if (failed > 0) {
    console.log("\nFailed tests:");
    testResults.filter((t) => !t.passed).forEach((t) => console.log(`  - ${t.name}: ${t.error}`));
  }

  await mongoose.disconnect();
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error("Test suite error:", e);
  process.exit(1);
});
