import mongoose from "mongoose";
import dns from "node:dns";

// Configure DNS to resolve MongoDB Atlas SRV records, preventing querySrv ECONNREFUSED
try {
  dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);
  if (dns.setDefaultResultOrder) {
    dns.setDefaultResultOrder("ipv4first");
  }
} catch (dnsErr) {
  console.warn("[db] Unable to set custom DNS servers:", dnsErr.message);
}

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error("MONGO_URI is not defined in environment variables");
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host} / ${conn.connection.name}`);
};

export default connectDB;
