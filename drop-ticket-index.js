import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);
const collection = mongoose.connection.collection("tickets");

const indexes = await collection.indexes();
console.log("Current indexes:", indexes);


await mongoose.disconnect();