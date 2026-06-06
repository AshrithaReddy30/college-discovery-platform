import mongoose from 'mongoose';
import dbConnect from './src/config/db.js';
import User from './src/models/User.js';

const reset = async () => {
  try {
    await dbConnect();
    const result = await User.deleteMany({});
    console.log('Deleted', result.deletedCount, 'users');
    process.exit(0);
  } catch (err) {
    console.error('Error resetting DB', err);
    process.exit(1);
  }
};

reset();
