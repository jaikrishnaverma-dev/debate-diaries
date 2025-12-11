export interface Group {
  _id: string;
  name: string;
  description: string;
  category: string;
  privacy: {
    isPublic: boolean;
    requireApproval: boolean;
  };
  members: Array<{
    userId: string;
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
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  lastActivity: Date;
}