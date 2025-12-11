import mongoose, { Document, Schema } from 'mongoose';

export interface IGroup extends Document {
  name: string;
  description: string;
  category: string;
  privacy: {
    isPublic: boolean;
    requireApproval: boolean;
  };
  members: Array<{
    userId: mongoose.Types.ObjectId;
    role: 'admin' | 'moderator' | 'member';
    joinedAt: Date;
    isActive: boolean;
  }>;
  settings: {
    aiEnabled: boolean;
    aiStrictness: 'strict' | 'moderate' | 'relaxed';
    allowImages: boolean;
    allowFiles: boolean;
    maxMembers: number;
  };
  stats: {
    totalMessages: number;
    totalFactChecks: number;
    activeMembers: number;
  };
  avatar?: string;
  tags: string[];
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  lastActivity: Date;
}

const GroupSchema: Schema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 100,
  },
  description: {
    type: String,
    maxlength: 1000,
    trim: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['Science', 'Politics', 'History', 'Technology', 'Health', 'General'],
  },
  privacy: {
    isPublic: {
      type: Boolean,
      default: true,
    },
    requireApproval: {
      type: Boolean,
      default: function() {
        return !this.isPublic; // Private groups require approval by default
      },
    },
  },
  members: [{
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['admin', 'moderator', 'member'],
      required: true,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  }],
  settings: {
    aiEnabled: {
      type: Boolean,
      default: true,
    },
    aiStrictness: {
      type: String,
      enum: ['strict', 'moderate', 'relaxed'],
      default: 'moderate',
    },
    allowImages: {
      type: Boolean,
      default: true,
    },
    allowFiles: {
      type: Boolean,
      default: false,
    },
    maxMembers: {
      type: Number,
      default: 1000,
    },
  },
  stats: {
    totalMessages: {
      type: Number,
      default: 0,
    },
    totalFactChecks: {
      type: Number,
      default: 0,
    },
    activeMembers: {
      type: Number,
      default: 1,
    },
  },
  avatar: String,
  tags: [String],
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  lastActivity: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt field before saving
GroupSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Indexes
GroupSchema.index({ name: 1 });
GroupSchema.index({ category: 1 });
GroupSchema.index({ 'privacy.isPublic': 1 });
GroupSchema.index({ 'members.userId': 1 });
GroupSchema.index({ lastActivity: -1 });
GroupSchema.index({ tags: 1 });

export default mongoose.models.Group || mongoose.model<IGroup>('Group', GroupSchema);