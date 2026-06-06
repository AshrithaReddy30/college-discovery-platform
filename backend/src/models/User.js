import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const Schema = mongoose.Schema;

const UserSchema = new Schema({
  name: { 
    type: String, 
    required: [true, 'Please provide a name'], 
    trim: true 
  },
  email: { 
    type: String, 
    required: [true, 'Please provide an email address'], 
    unique: true, 
    index: true, 
    lowercase: true, 
    trim: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email address'
    ]
  },
  password: { 
    type: String, 
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Exclude password from query results by default
  },
  bookmarks: [{ 
    type: Schema.Types.ObjectId, 
    ref: 'College' 
  }],
  savedComparisons: [
    {
      name: { 
        type: String, 
        required: [true, 'Please provide a name for comparison'] 
      },
      colleges: [{ 
        type: Schema.Types.ObjectId, 
        ref: 'College' 
      }],
      createdAt: { 
        type: Date, 
        default: Date.now 
      }
    }
  ]
}, {
  timestamps: true
});

// Encrypt password using bcrypt before saving
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Compare input passwords with the hashed database password
UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', UserSchema);
