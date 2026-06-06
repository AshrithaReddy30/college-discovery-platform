import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import User from '../models/User.js';
import College from '../models/College.js';
import Review from '../models/Review.js';
import { collegesData, usersData } from '../utils/mockData.js';

let mongod = null;

const generateReviews = (users, colleges) => {
  const reviews = [];
  const reviewTemplates = [
    { rating: 5, title: "Excellent Academics and Campus Life", content: "The faculty is highly experienced and the infrastructure is top-notch. Placements are amazing and the campus life is vibrant." },
    { rating: 4, title: "Great College, Tough Competition", content: "Academically rigorous, which is good but stressful. The peers are highly competitive. Placements are very good." },
    { rating: 5, title: "Best Decision of My Life", content: "I had a wonderful time here. The curriculum is industry-relevant and the alumni network is extremely helpful." },
    { rating: 3, title: "Good but room for improvement", content: "The academics are solid, but the hostel facilities and food could be much better. Placements are decent." },
    { rating: 4, title: "Solid ROI and Opportunities", content: "The fees are reasonable for the opportunities provided. Great exposure through clubs and fests." }
  ];

  colleges.forEach(college => {
    const numReviews = Math.floor(Math.random() * 2) + 2; 
    const shuffledUsers = [...users].sort(() => 0.5 - Math.random());
    const selectedUsers = shuffledUsers.slice(0, numReviews);

    selectedUsers.forEach((user) => {
      const template = reviewTemplates[Math.floor(Math.random() * reviewTemplates.length)];
      reviews.push({
        user: user._id,
        college: college._id,
        rating: template.rating,
        title: template.title,
        content: template.content
      });
    });
  });

  return reviews;
};

const seedIfEmpty = async () => {
  try {
    const collegeCount = await College.countDocuments();
    if (collegeCount === 0) {
      console.log('Database is empty. Seeding mock data automatically...');
      const createdUsers = await User.create(usersData);
      const createdColleges = await College.create(collegesData);

      const reviewsData = generateReviews(createdUsers, createdColleges);

      for (const r of reviewsData) {
        await Review.create(r);
      }
      console.log('Mock database seeding completed successfully!');
    }
  } catch (err) {
    console.error('Auto-seeding error:', err.message);
  }
};

const connectDB = async () => {
  try {
    let dbUri = process.env.MONGODB_URI;

    if (process.env.USE_IN_MEMORY_DB === 'true' || !dbUri) {
      console.log('Spinning up MongoDB Memory Server...');
      mongod = await MongoMemoryServer.create();
      dbUri = mongod.getUri();
      console.log(`MongoDB Memory Server started at: ${dbUri}`);
    }

    const conn = await mongoose.connect(dbUri, { serverSelectionTimeoutMS: 2000 });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    await seedIfEmpty();
  } catch (error) {
    console.error(`Database Connection Error: ${error.message}`);
    if ((error.message.includes('ECONNREFUSED') || error.message.includes('MongooseServerSelectionError') || error.name === 'MongooseServerSelectionError') && !mongod) {
      console.log('Connection refused on local MongoDB. Launching MongoDB Memory Server as fallback...');
      try {
        mongod = await MongoMemoryServer.create();
        const fallbackUri = mongod.getUri();
        const conn = await mongoose.connect(fallbackUri, { serverSelectionTimeoutMS: 2000 });
        console.log(`MongoDB Connected (Fallback In-Memory Server): ${conn.connection.host}`);
        await seedIfEmpty();
        return;
      } catch (fallbackError) {
        console.error(`Fallback Memory Server failed to start: ${fallbackError.message}`);
      }
    }
    process.exit(1);
  }
};

export default connectDB;
