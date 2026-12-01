import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);
const collection = mongoose.connection.collection("tickets");

// 1. اعرض كل الإندكسات الحالية
const indexes = await collection.indexes();
console.log("Current indexes:", indexes);

// 2. امسح الإندكس القديم بالاسم بتاعه (غيّر الاسم حسب اللي يظهرلك)
// مثلاً لو اسمه "queueId_1_ticketNumber_1":
// await collection.dropIndex("queueId_1_ticketNumber_1");

await mongoose.disconnect();