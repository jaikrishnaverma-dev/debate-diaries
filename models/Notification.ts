import mongoose, { Document, Schema } from 'mongoose';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  type: 'message' | 'fact_check' | 'mention' | 'group_invite' | 'reply';
  data: {
    groupId?: mongoose.Types.ObjectId;
    messageId?: mongoose.Types.ObjectId;
    fromUserId?: mongoose.Types.ObjectId;
    text: string;
  };
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
}

const NotificationSchema: Schema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['message', 'fact_check', 'mention', 'group_invite', 'reply'],
    required: true,
  },
  data: {
    groupId: {
      type: Schema.Types.ObjectId,
      ref: 'Group',
    },
    messageId: {
      type: Schema.Types.ObjectId,
      ref: 'Message',
    },
    fromUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    text: {
      type: String,
      required: true,
    },
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  readAt: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Indexes
NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
NotificationSchema.index({ createdAt: -1 });

export default mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);