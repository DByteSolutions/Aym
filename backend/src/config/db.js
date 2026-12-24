import dns from "node:dns";
import mongoose from "mongoose";

// Optional override for broken local DNS resolvers (e.g. hotspot/captive portals
// that return malformed SRV responses to Node's c-ares resolver).
// Set DNS_SERVERS="8.8.8.8,1.1.1.1" in .env to bypass the system resolver.
if (process.env.DNS_SERVERS) {
  dns.setServers(process.env.DNS_SERVERS.split(",").map((s) => s.trim()));
}

const connectDB = async () => {
try {
const connectionInstance = await mongoose.connect(
process.env.MONGODB_URI
);


console.log(
  `✅ MongoDB Connected: ${connectionInstance.connection.host}`
);

console.log(
  `📦 Database: ${connectionInstance.connection.name}`
);


} catch (error) {
console.error(
`❌ MongoDB Connection Error: ${error.message}`
);


process.exit(1);


}
};

export default connectDB;
