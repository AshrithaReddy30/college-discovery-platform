import mongoose from 'mongoose';

const Schema = mongoose.Schema;

// Child Schema for courses offered by colleges
const CourseSchema = new Schema({
  name: { 
    type: String, 
    required: [true, 'Course name is required'], 
    index: true, 
    trim: true 
  },
  duration: { 
    type: String, 
    default: "4 Years", 
    trim: true 
  },
  annualFees: { 
    type: Number, 
    required: [true, 'Annual fee rate is required'],
    index: true 
  }
});

const CollegeSchema = new Schema({
  name: { 
    type: String, 
    required: [true, 'Please provide a college name'], 
    trim: true 
  },
  slug: { 
    type: String, 
    required: true, 
    unique: true, 
    index: true, 
    lowercase: true, 
    trim: true 
  },
  location: {
    city: { 
      type: String, 
      required: [true, 'Please add a city location'], 
      index: true, 
      trim: true 
    },
    state: { 
      type: String, 
      required: [true, 'Please add a state location'], 
      index: true, 
      trim: true 
    }
  },
  logo: { 
    type: String, 
    default: "" 
  },
  coverImage: { 
    type: String, 
    default: "" 
  },
  establishedYear: { 
    type: Number 
  },
  description: { 
    type: String, 
    required: [true, 'Please add a description'] 
  },
  courses: [CourseSchema],
  placements: {
    averagePackage: { 
      type: Number, 
      default: 0, 
      index: true 
    }, // in LPA (Lakhs Per Annum)
    highestPackage: { 
      type: Number, 
      default: 0 
    }, // in LPA
    topRecruiters: [{ 
      type: String, 
      trim: true 
    }]
  },
  rating: { 
    type: Number, 
    default: 0, 
    index: true,
    min: 0,
    max: 5
  },
  reviewsCount: { 
    type: Number, 
    default: 0 
  }
}, {
  timestamps: true
});

// Compound Text Index for optimal full-text search capabilities
CollegeSchema.index({ 
  name: 'text', 
  'location.city': 'text', 
  'location.state': 'text', 
  description: 'text' 
}, {
  weights: {
    name: 10,
    'location.city': 5,
    'location.state': 3,
    description: 1
  },
  name: 'CollegeTextSearchIndex'
});

export default mongoose.model('College', CollegeSchema);
