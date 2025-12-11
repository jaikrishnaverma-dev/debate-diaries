import mongoose, { Document, Schema } from 'mongoose';

export interface IMessage extends Document {
  groupId: mongoose.Types.ObjectId;
  senderId: mongoose.Types.ObjectId | null; // null for AI messages
  type: 'text' | 'image' | 'file' | 'system' | 'ai_correction';
  content: string;
  isAI: boolean;
  replyTo?: {
    messageId: mongoose.Types.ObjectId;
    preview: string;
  };
  mentions: mongoose.Types.ObjectId[];
  aiMetadata?: {
    isFactCheck: boolean;
    claim?: string;
    verdict?: 'true' | 'false' | 'misleading' | 'unverified';
    confidence?: number;
    sources?: Array<{
      title: string;
      url: string;
      snippet: string;
      credibility: 'high' | 'medium' | 'low';
    }>;
    correctedMessageId?: mongoose.Types.ObjectId;
  };
  reactions: Array<{
    userId: mongoose.Types.ObjectId;
    type: 'helpful' | 'agree' | 'disagree' | 'insightful';
    timestamp: Date;
  }>;
  attachments?: Array<{
    type: 'image' | 'file';
    url: string;
    name: string;
    size: number;
  }>;
  isEdited: boolean;
  editedAt?: Date;
  isDeleted: boolean;
  deletedAt?: Date;
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema: Schema = new Schema({
  groupId: {
    type: Schema.Types.ObjectId,
    ref: 'Group',
    required: true,
  },
  senderId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: false, // Can be null for AI messages
  },
  type: {
    type: String,
    enum: ['text', 'image', 'file', 'system', 'ai_correction'],
    default: 'text',
  },
  content: {
    type: String,
    required: true,
    maxlength: 5000,
  },
  isAI: {
    type: Boolean,
    default: false,
  },
  replyTo: {
    messageId: {
      type: Schema.Types.ObjectId,
      ref: 'Message',
    },
    preview: {
      type: String,
      maxlength: 100,
    },
  },
  mentions: [{
    type: Schema.Types.ObjectId,
    ref: 'User',
  }],
  aiMetadata: {
    isFactCheck: {
      type: Boolean,
      default: false,
    },
    claim: String,
    verdict: {
      type: String,
      enum: ['true', 'false', 'misleading', 'unverified'],
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100,
    },
    sources: [{
      title: String,
      url: String,
      snippet: String,
      credibility: {
        type: String,
        enum: ['high', 'medium', 'low'],
      },
    }],
    correctedMessageId: {
      type: Schema.Types.ObjectId,
      ref: 'Message',
    },
  },
  reactions: [{
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    type: {
      type: String,
      enum: ['helpful', 'agree', 'disagree', 'insightful'],
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  }],
  attachments: [{
    type: {
      type: String,
      enum: ['image', 'file'],
    },
    url: String,
    name: String,
    size: Number,
  }],
  isEdited: {
    type: Boolean,
    default: false,
  },
  editedAt: Date,
  isDeleted: {
    type: Boolean,
    default: false,
  },
  deletedAt: Date,
  timestamp: {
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
MessageSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Indexes
MessageSchema.index({ groupId: 1, timestamp: -1 });
MessageSchema.index({ senderId: 1, timestamp: -1 });
MessageSchema.index({ 'aiMetadata.isFactCheck': 1 });
MessageSchema.index({ 'aiMetadata.correctedMessageId': 1 });
MessageSchema.index({ timestamp: -1 });

export default mongoose.models.Message || mongoose.model<IMessage>('Message', MessageSchema);