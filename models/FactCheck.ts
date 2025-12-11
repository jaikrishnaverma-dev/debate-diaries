import mongoose, { Document, Schema } from 'mongoose';

export interface IFactCheck extends Document {
  groupId: mongoose.Types.ObjectId;
  originalMessageId: mongoose.Types.ObjectId;
  correctionMessageId: mongoose.Types.ObjectId;
  claim: string;
  verdict: 'true' | 'false' | 'misleading' | 'unverified';
  confidence: number;
  sources: Array<{
    title: string;
    url: string;
    snippet: string;
    credibility: 'high' | 'medium' | 'low';
  }>;
  category: string;
  originalAuthor: mongoose.Types.ObjectId;
  userFeedback: Array<{
    userId: mongoose.Types.ObjectId;
    helpful: boolean;
    comment?: string;
    timestamp: Date;
  }>;
  viewCount: number;
  shareCount: number;
  timestamp: Date;
  createdAt: Date;
}

const FactCheckSchema: Schema = new Schema({
  groupId: {
    type: Schema.Types.ObjectId,
    ref: 'Group',
    required: true,
  },
  originalMessageId: {
    type: Schema.Types.ObjectId,
    ref: 'Message',
    required: true,
  },
  correctionMessageId: {
    type: Schema.Types.ObjectId,
    ref: 'Message',
    required: true,
  },
  claim: {
    type: String,
    required: true,
  },
  verdict: {
    type: String,
    enum: ['true', 'false', 'misleading', 'unverified'],
    required: true,
  },
  confidence: {
    type: Number,
    required: true,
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
  category: {
    type: String,
    enum: ['Science', 'Politics', 'History', 'Health', 'General'],
  },
  originalAuthor: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  userFeedback: [{
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    helpful: Boolean,
    comment: String,
    timestamp: {
      type: Date,
      default: Date.now,
    },
  }],
  viewCount: {
    type: Number,
    default: 0,
  },
  shareCount: {
    type: Number,
    default: 0,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Indexes
FactCheckSchema.index({ groupId: 1, timestamp: -1 });
FactCheckSchema.index({ claim: 'text' });
FactCheckSchema.index({ verdict: 1 });
FactCheckSchema.index({ category: 1 });
FactCheckSchema.index({ originalAuthor: 1 });

export default mongoose.models.FactCheck || mongoose.model<IFactCheck>('FactCheck', FactCheckSchema);