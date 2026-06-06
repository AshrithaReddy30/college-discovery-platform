import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import College from '../models/College.js';
import Review from '../models/Review.js';
import { collegesData, usersData } from './mockData.js';

// Load environment variables
dotenv.config();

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
    // Pick 2-3 random users to review this college
    const numReviews = Math.floor(Math.random() * 2) + 2; // 2 or 3 reviews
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

const seedDB = async () => {
  try {
    const dbUri = process.env.MONGODB_URI;
    if (!dbUri) {
      throw new Error("MONGODB_URI is not set in environment variables");
    }

    await mongoose.connect(dbUri);
    console.log("Connected to MongoDB for seeding...");

    // 1. Clear Existing Data
    await User.deleteMany();
    await College.deleteMany();
    await Review.deleteMany();
    console.log("Cleared all existing Users, Colleges, and Reviews.");

    // 2. Insert Users
    const createdUsers = await User.create(usersData);
    console.log(`Successfully seeded ${createdUsers.length} Users.`);

    // 3. Insert Colleges
    const createdColleges = await College.create(collegesData);
    console.log(`Successfully seeded ${createdColleges.length} Colleges.`);

    // 4. Insert Reviews
    const reviewsData = generateReviews(createdUsers, createdColleges);

    for (const review of reviewsData) {
      await Review.create(review);
    }
    console.log(`Successfully seeded ${reviewsData.length} Reviews (Average rating triggers fired).`);

    // Let's print out the first 5 colleges with computed ratings to verify trigger is working
    const verifiedColleges = await College.find().limit(5);
    console.log("\n--- Verification of ratings in colleges collection ---");
    verifiedColleges.forEach(col => {
      console.log(`College: ${col.name} | Rating: ${col.rating} | Reviews Count: ${col.reviewsCount}`);
    });

    console.log("\nDatabase Seeding completed successfully!");
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`Error seeding database: ${error.message}`);
    if (mongoose.connection.readyState === 1) {
      mongoose.connection.close();
    }
    process.exit(1);
  }
};

// Execute seeding script
seedDB();
