import nextConfig from "next/config";

const { publicRuntimeConfig, serverRuntimeConfig } = nextConfig();

export const siteConfig = {
  name: "Debate Diaries",
  description: "AI-Powered Community Debate Platform",
  url: process.env.NEXTAUTH_URL || "http://localhost:3000",
  maxMessageLength: 5000,
  maxBioLength: 500,
  maxGroupDescriptionLength: 1000,
  defaultUserReputation: 0,
  categories: [
    "Science",
    "Politics",
    "History",
    "Technology",
    "Health",
    "General",
  ],
  aiStrictnessLevels: ["strict", "moderate", "relaxed"],
  messagePaginationSize: 50,
  groupPaginationSize: 20,
};

export const constants = {
  MIN_USERNAME_LENGTH: 3,
  MAX_USERNAME_LENGTH: 30,
  MIN_GROUP_NAME_LENGTH: 3,
  MAX_GROUP_NAME_LENGTH: 100,
  MIN_PASSWORD_LENGTH: 8,
  SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours
  MESSAGE_REACTION_TYPES: [
    "helpful",
    "agree",
    "disagree",
    "insightful",
  ],
  FACT_CHECK_VERDICT_TYPES: [
    "true",
    "false",
    "misleading",
    "unverified",
  ],
};
