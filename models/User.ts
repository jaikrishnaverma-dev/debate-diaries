import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  username: string;
  email: string;
  passwordHash: string;
  profile: {
    avatar?: string;
    bio?: string;
    interests: string[];
    location?: string;
  };
  reputation: {
    score: number;
    accurateStatements: number;
    correctedStatements: number;
    helpfulContributions: number;
  };
  settings: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    aiStrictness: 'strict' | 'moderate' | 'relaxed';
  };
  role: 'member' | 'moderator' | 'admin';
  isActive: boolean;
  isVerified: boolean;
  lastActive: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  passwordHash: {
    type: String,
    required: true,
  },
  profile: {
    avatar: String,
    bio: {
      type: String,
      maxlength: 500,
    },
    interests: [{
      type: String,
      lowercase: true,
    }],
    location: String,
  },
  reputation: {
    score: {
      type: Number,
      default: 0,
    },
    accurateStatements: {
      type: Number,
      default: 0,
    },
    correctedStatements: {
      type: Number,
      default: 0,
    },
    helpfulContributions: {
      type: Number,
      default: 0,
    },
  },
  settings: {
    emailNotifications: {
      type: Boolean,
      default: true,
    },
    pushNotifications: {
      type: Boolean,
      default: true,
    },
    aiStrictness: {
      type: String,
      enum: ['strict', 'moderate', 'relaxed'],
      default: 'moderate',
    },
  },
  role: {
    type: String,
    enum: ['member', 'moderator', 'admin'],
    default: 'member',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  lastActive: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt field before saving
UserSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Indexes
UserSchema.index({ username: 1 }, { unique: true });
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ 'reputation.score': -1 }); // For leaderboards
UserSchema.index({ createdAt: -1 }); // For sorting

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);