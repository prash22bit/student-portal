import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`\x1b[32m%s\x1b[0m`, `MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`\x1b[31m%s\x1b[0m`, `MongoDB Connection Error: ${error.message}`);
    console.log(`\x1b[33m%s\x1b[0m`, `Tip: Please make sure your local MongoDB instance is running at ${process.env.MONGODB_URI || 'mongodb://localhost:27017/student_portal'}.`);
    console.log(`\x1b[33m%s\x1b[0m`, `To start MongoDB locally, run 'brew services start mongodb-community' (on macOS) or download MongoDB from https://www.mongodb.com/try/download/community.`);
    console.log(`\x1b[33m%s\x1b[0m`, `Or, update the MONGODB_URI in your backend/.env file to a valid remote Atlas URI.`);
    // We choose not to force-exit process here so that the server can still run and provide a useful message or fallback
  }
};

export default connectDB;
