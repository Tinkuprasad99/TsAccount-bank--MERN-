const mongoose = require('mongoose');

const connectToDatabase = async () => {
  const uri =
    process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/test-mp';

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log(`Connected to MongoDB database successfully👍 "${mongoose.connection.name}".`);
};

module.exports = connectToDatabase;
