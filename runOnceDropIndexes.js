import "dotenv/config";
import mongoose from "mongoose";
import Ticket from "./src/features/tickets/model/ticketModel.js";

const indexesToDrop = [
  "queueId_1_ticketNumber_1",
  "queueId_1_status_1_ticketNumber_1",
  "dateString_1",
  "queueId_1_dateString_1_ticketNumber_1",
  "queueId_1_dateString_1_status_1_ticketNumber_1",
];

async function dropOnce() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in environment variables");
    }

    await mongoose.connect(process.env.MONGO_URI);

    const existingIndexes = await Ticket.collection.indexes();
    const existingNames = new Set(existingIndexes.map((idx) => idx.name));

    for (const name of indexesToDrop) {
      if (existingNames.has(name)) {
        await Ticket.collection.dropIndex(name);
        console.log(`✅ Dropped index: ${name}`);
      } else {
        console.log(`⏭️ Skipped (not found): ${name}`);
      }
    }

    await Ticket.syncIndexes();
    console.log("✅ Synced schema indexes successfully.");
  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

dropOnce();