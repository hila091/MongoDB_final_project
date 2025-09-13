const mongoose = require('mongoose');
require("dotenv").config();
main().catch(err => console.log(err));

// console.log(process.env.MONGO_DB);

async function main() {
  await mongoose.connect(process.env.MONGO_DB);
  console.log("mongo connect toys");
  // await mongoose.connect('mongodb://127.0.0.1:27017/test');
  // use `await mongoose.connect('mongodb://user:password@127.0.0.1:27017/test');` if your database has auth enabled
}