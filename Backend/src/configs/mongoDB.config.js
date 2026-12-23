import mongoose from "mongoose";
import dns from "node:dns/promises";

// Optional custom DNS override (useful only if a local ISP blocks MongoDB SRV lookups)
if (process.env.DNS_SERVERS) {
  const servers = process.env.DNS_SERVERS.split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (servers.length > 0) {
    dns.setServers(servers);
  }
}

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("MONGODB_URI environment variable is not set");
  }

  try {
    const connectionInstance = await mongoose.connect(mongoUri);
    console.log("Database Connected:", connectionInstance.connection.host);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

export default connectDB;
