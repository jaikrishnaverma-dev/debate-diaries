export interface User {
  _id: string;
  username: string;
  email: string;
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