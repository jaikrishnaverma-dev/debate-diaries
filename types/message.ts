export interface Message {
  _id: string;
  groupId: string;
  senderId: string | null; // null for AI messages
  type: 'text' | 'image' | 'file' | 'system' | 'ai_correction';
  content: string;
  isAI: boolean;
  replyTo?: {
    messageId: string;
    preview: string;
  };
  mentions: string[];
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
    correctedMessageId?: string;
  };
  reactions: Array<{
    userId: string;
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