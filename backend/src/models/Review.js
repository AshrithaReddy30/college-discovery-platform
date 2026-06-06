import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const ReviewSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Review must belong to a user']
  },
  college: {
    type: Schema.Types.ObjectId,
    ref: 'College',
    required: [true, 'Review must relate to a college'],
    index: true
  },
  rating: {
    type: Number,
    required: [true, 'Please add a rating between 1 and 5'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot be more than 5']
  },
  title: {
    type: String,
    required: [true, 'Please add a brief review title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  content: {
    type: String,
    required: [true, 'Please provide some detail in your review content']
  }
}, {
  timestamps: true
});

// Compound unique index: prevents a single user from publishing multiple reviews for the same college
ReviewSchema.index({ college: 1, user: 1 }, { unique: true });

// Static method to aggregate ratings and count reviews for a college
ReviewSchema.statics.calculateAverageRating = async function(collegeId) {
  const stats = await this.aggregate([
    {
      $match: { college: collegeId }
    },
    {
      $group: {
        _id: '$college',
        averageRating: { $avg: '$rating' },
        reviewsCount: { $sum: 1 }
      }
    }
  ]);

  try {
    if (stats.length > 0) {
      await this.model('College').findByIdAndUpdate(collegeId, {
        rating: Math.round(stats[0].averageRating * 10) / 10,
        reviewsCount: stats[0].reviewsCount
      });
    } else {
      await this.model('College').findByIdAndUpdate(collegeId, {
        rating: 0,
        reviewsCount: 0
      });
    }
  } catch (err) {
    console.error(`Error updating college rating stats: ${err.message}`);
  }
};

// Recalculate average rating after review is saved
ReviewSchema.post('save', async function() {
  await this.constructor.calculateAverageRating(this.college);
});

// Recalculate average rating after a review is deleted
ReviewSchema.post('findOneAndDelete', async function(doc) {
  if (doc) {
    await doc.constructor.calculateAverageRating(doc.college);
  }
});

export default mongoose.model('Review', ReviewSchema);
