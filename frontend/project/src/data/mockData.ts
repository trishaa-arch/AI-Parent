export const childProfile = {
  name: "Alex Johnson",
  age: 14,
  avatar: "https://images.pexels.com/photos/1382731/pexels-photo-1382731.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=1",
};

export const summaryStats = {
  overallRiskScore: 68,
  weeklyScreenTime: 42.5,
  addictionSpikes: 7,
  dominantEmotion: "Anxious",
};

export const weeklySummary = {
  usageChange: "+15%",
  riskChange: "+12 points",
  lateNightUsage: "3 nights",
  insight: "Alex's screen time increased by 15% this week. Risk score went up by 12 points. Late-night usage detected on 3 nights (past 11 PM). Most risky conversations occurred on gaming platforms."
};

export const usageData = [
  { day: "Mon", hours: 5.2 },
  { day: "Tue", hours: 4.8 },
  { day: "Wed", hours: 6.1 },
  { day: "Thu", hours: 7.3 },
  { day: "Fri", hours: 8.2 },
  { day: "Sat", hours: 5.5 },
  { day: "Sun", hours: 5.4 },
];

export const appCategoryData = [
  { name: "Social", value: 35, color: "#60A5FA" },
  { name: "Gaming", value: 30, color: "#34D399" },
  { name: "Education", value: 15, color: "#FBBF24" },
  { name: "Entertainment", value: 20, color: "#F87171" },
];

export const riskHeatmapData = [
  { day: "Mon", hours: [20, 30, 25, 40, 35, 30, 25, 35, 40, 45, 50, 55, 60, 65, 70, 60, 55, 50, 45, 60, 75, 80, 70, 40] },
  { day: "Tue", hours: [15, 20, 25, 30, 35, 40, 30, 35, 40, 45, 50, 55, 60, 65, 60, 55, 50, 45, 40, 50, 60, 70, 65, 35] },
  { day: "Wed", hours: [25, 30, 35, 40, 45, 50, 40, 45, 50, 55, 60, 65, 70, 75, 80, 70, 65, 60, 55, 70, 85, 90, 80, 50] },
  { day: "Thu", hours: [30, 35, 40, 45, 50, 55, 45, 50, 55, 60, 65, 70, 75, 80, 85, 80, 75, 70, 65, 80, 90, 95, 85, 55] },
  { day: "Fri", hours: [35, 40, 45, 50, 55, 60, 50, 55, 60, 65, 70, 75, 80, 85, 90, 85, 80, 75, 70, 85, 95, 98, 90, 60] },
  { day: "Sat", hours: [25, 30, 35, 40, 45, 50, 40, 45, 50, 55, 60, 65, 70, 75, 70, 65, 60, 55, 50, 65, 75, 80, 75, 45] },
  { day: "Sun", hours: [20, 25, 30, 35, 40, 45, 35, 40, 45, 50, 55, 60, 65, 70, 65, 60, 55, 50, 45, 60, 70, 75, 70, 40] },
];

export const riskyConversations = [
  {
    id: 1,
    platform: "Discord",
    riskType: "Inappropriate Content",
    severity: "High",
    time: "2024-01-10 22:45",
    message: "Hey, check out this link... [REDACTED]",
    keywords: ["link", "check out"],
    explanation: "Potential external link sharing from unknown source. Late-night conversation."
  },
  {
    id: 2,
    platform: "Instagram",
    riskType: "Cyberbullying",
    severity: "Medium",
    time: "2024-01-09 16:30",
    message: "Nobody likes you anyway...",
    keywords: ["nobody likes you"],
    explanation: "Negative language detected. Possible bullying behavior or being bullied."
  },
  {
    id: 3,
    platform: "WhatsApp",
    riskType: "Personal Info Sharing",
    severity: "High",
    time: "2024-01-08 19:15",
    message: "My address is [REDACTED]",
    keywords: ["address", "personal info"],
    explanation: "Child may be sharing personal information with strangers."
  },
  {
    id: 4,
    platform: "TikTok",
    riskType: "Harmful Trends",
    severity: "Medium",
    time: "2024-01-07 20:00",
    message: "Let's try that viral challenge...",
    keywords: ["viral challenge"],
    explanation: "Reference to potentially dangerous online challenge."
  },
  {
    id: 5,
    platform: "Snapchat",
    riskType: "Stranger Contact",
    severity: "High",
    time: "2024-01-06 23:30",
    message: "Who are you? Never met you before...",
    keywords: ["never met", "stranger"],
    explanation: "Communication with unknown contacts during late hours."
  },
];

export const hourlyUsageData = [
  { hour: "00:00", usage: 0 },
  { hour: "01:00", usage: 0 },
  { hour: "02:00", usage: 0 },
  { hour: "03:00", usage: 0 },
  { hour: "04:00", usage: 0 },
  { hour: "05:00", usage: 0 },
  { hour: "06:00", usage: 0 },
  { hour: "07:00", usage: 5 },
  { hour: "08:00", usage: 15 },
  { hour: "09:00", usage: 25 },
  { hour: "10:00", usage: 30 },
  { hour: "11:00", usage: 35 },
  { hour: "12:00", usage: 40 },
  { hour: "13:00", usage: 45 },
  { hour: "14:00", usage: 50 },
  { hour: "15:00", usage: 65 },
  { hour: "16:00", usage: 80 },
  { hour: "17:00", usage: 95 },
  { hour: "18:00", usage: 85 },
  { hour: "19:00", usage: 75 },
  { hour: "20:00", usage: 90 },
  { hour: "21:00", usage: 98 },
  { hour: "22:00", usage: 85 },
  { hour: "23:00", usage: 45 },
];

export const emotionalTrendData = [
  { day: "Mon", happy: 30, sad: 20, angry: 15, anxious: 35 },
  { day: "Tue", happy: 35, sad: 15, angry: 20, anxious: 30 },
  { day: "Wed", happy: 25, sad: 25, angry: 25, anxious: 40 },
  { day: "Thu", happy: 20, sad: 30, angry: 20, anxious: 45 },
  { day: "Fri", happy: 40, sad: 15, angry: 15, anxious: 30 },
  { day: "Sat", happy: 50, sad: 10, angry: 10, anxious: 25 },
  { day: "Sun", happy: 45, sad: 15, angry: 15, anxious: 30 },
];

export const emotionDistribution = [
  { name: "Happy", value: 35, color: "#34D399" },
  { name: "Sad", value: 20, color: "#60A5FA" },
  { name: "Angry", value: 15, color: "#F87171" },
  { name: "Anxious", value: 30, color: "#FBBF24" },
];

export const weeklyReports = [
  {
    id: 1,
    week: "Week of Jan 8-14, 2024",
    overallScore: 68,
    highlights: ["Screen time increased 15%", "7 risky conversations detected", "3 late-night usage incidents"],
  },
  {
    id: 2,
    week: "Week of Jan 1-7, 2024",
    overallScore: 56,
    highlights: ["Screen time stable", "4 risky conversations detected", "1 late-night usage incident"],
  },
  {
    id: 3,
    week: "Week of Dec 25-31, 2023",
    overallScore: 52,
    highlights: ["Screen time decreased 8%", "2 risky conversations detected", "No late-night usage"],
  },
];

export const recommendedActions = [
  {
    id: 1,
    title: "Set Screen Time Limits",
    description: "Consider reducing daily screen time to 4-5 hours for healthier habits.",
    priority: "High"
  },
  {
    id: 2,
    title: "Review Discord Contacts",
    description: "Check who your child is communicating with on Discord, especially late at night.",
    priority: "High"
  },
  {
    id: 3,
    title: "Enable Bedtime Mode",
    description: "Set device restrictions after 10 PM to prevent late-night usage.",
    priority: "Medium"
  },
  {
    id: 4,
    title: "Discuss Online Safety",
    description: "Have a conversation about sharing personal information online.",
    priority: "High"
  },
  {
    id: 5,
    title: "Monitor Gaming Platforms",
    description: "Gaming platforms show increased activity. Review game selections and interactions.",
    priority: "Medium"
  },
];
