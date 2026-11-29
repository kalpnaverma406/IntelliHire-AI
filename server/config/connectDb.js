import mongoose from "mongoose";
import dns from "node:dns";

const isDnsError = (error) =>
  ["ENOTFOUND", "ECONNREFUSED", "ETIMEOUT", "ESERVFAIL"].includes(error?.code) ||
  /querySrv|ENOTFOUND/i.test(error?.message || "");

const tryConnect = () =>
  mongoose.connect(process.env.MONGODB_URL, { serverSelectionTimeoutMS: 15000 });

const connectDb = async () => {
  if (!process.env.MONGODB_URL) {
    console.log("Database Error: MONGODB_URL is missing in server/.env");
    return;
  }
  try {
    await tryConnect();
    console.log("Database Connected");
  } catch (error) {
    // "querySrv ENOTFOUND" = this PC's DNS cannot resolve the mongodb+srv:// address
    // (common with some ISP / router / VPN DNS). Retry once using public DNS servers.
    if (isDnsError(error)) {
      console.log(`Database DNS lookup failed (${error.message}). Retrying with public DNS (8.8.8.8 / 1.1.1.1)...`);
      try {
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
        await tryConnect();
        console.log("Database Connected (via public DNS)");
        return;
      } catch (retryError) {
        error = retryError;
      }
    }
    console.log(`Database Error ${error.message}`);
    console.log(
      "\nHow to fix:\n" +
      "  1. Open MongoDB Atlas -> Database: if the cluster says 'Paused', click Resume.\n" +
      "  2. Atlas -> Network Access: add your current IP (or 0.0.0.0/0 for testing).\n" +
      "  3. Check your internet / turn off VPN, or set your PC DNS to 8.8.8.8.\n" +
      "  4. Atlas -> Connect -> Drivers: copy the *standard* connection string\n" +
      "     (mongodb://host1,host2,host3/...) into MONGODB_URL if the SRV one keeps failing.\n"
    );
  }
};
export default connectDb;
