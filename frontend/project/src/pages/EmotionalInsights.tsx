import { useEffect, useState } from "react";
import {
  LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";
import Card from "../components/Card";
import ChartWrapper from "../components/ChartWrapper";
import { Smile, Frown, Angry, AlertCircle } from "lucide-react";
import { dashboard, Event } from "../services/api";
import { useChild } from "../context/ChildContext";

// Maps risk score ranges to emotion labels (derived from ML risk scores)
const getRiskEmotion = (risk: number) => {
  if (risk >= 0.8) return "Angry";
  if (risk >= 0.6) return "Anxious";
  if (risk >= 0.3) return "Sad";
  return "Happy";
};

const EMOTION_COLORS: Record<string, string> = {
  Happy: "#34D399",
  Sad: "#60A5FA",
  Angry: "#F87171",
  Anxious: "#FBBF24",
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function EmotionalInsights() {
  const { selectedChildId } = useChild();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedChildId) return;
    setLoading(true);
    dashboard.getEvents(selectedChildId)
      .then(setEvents)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [selectedChildId]);

  // Build emotion distribution from events
  const emotionCounts = events.reduce((acc: Record<string, number>, event) => {
    const emotion = getRiskEmotion(event.risk);
    acc[emotion] = (acc[emotion] || 0) + 1;
    return acc;
  }, {});

  const total = Object.values(emotionCounts).reduce((a, b) => a + b, 0) || 1;

  const emotionDistribution = Object.entries(emotionCounts).map(([name, count]) => ({
    name,
    value: Math.round((count / total) * 100),
    color: EMOTION_COLORS[name],
  }));

  const dominantEmotion = emotionDistribution.sort((a, b) => b.value - a.value)[0]?.name || "Happy";

  // Build daily trend
  const trendData = DAYS.map((day, i) => {
    const dayEvents = events.filter((e) => new Date(e.createdAt).getDay() === i);
    const counts = { Happy: 0, Sad: 0, Angry: 0, Anxious: 0 };
    dayEvents.forEach((e) => { counts[getRiskEmotion(e.risk) as keyof typeof counts]++; });
    const dayTotal = dayEvents.length || 1;
    return {
      day,
      happy: Math.round((counts.Happy / dayTotal) * 100),
      sad: Math.round((counts.Sad / dayTotal) * 100),
      angry: Math.round((counts.Angry / dayTotal) * 100),
      anxious: Math.round((counts.Anxious / dayTotal) * 100),
    };
  });

  const getEmotionIcon = (emotion: string) => {
    switch (emotion) {
      case "Happy":   return <Smile className="text-green-600" size={32} />;
      case "Sad":     return <Frown className="text-blue-600" size={32} />;
      case "Angry":   return <Angry className="text-red-600" size={32} />;
      case "Anxious": return <AlertCircle className="text-yellow-600" size={32} />;
      default:        return null;
    }
  };

  const getEmotionCardStyle = (emotion: string) => {
    switch (emotion) {
      case "Happy":   return "border-green-500 bg-green-50";
      case "Sad":     return "border-blue-500 bg-blue-50";
      case "Angry":   return "border-red-500 bg-red-50";
      case "Anxious": return "border-yellow-500 bg-yellow-50";
      default:        return "border-gray-500 bg-gray-50";
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-l-4 border-l-purple-500">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">About Emotional Analysis</h3>
        <p className="text-gray-700">
          Emotional patterns are derived from AI risk scores on your child's flagged conversations.
          Higher risk scores correlate with anxious or angry emotional states.
        </p>
      </Card>

      {!selectedChildId && (
        <Card className="text-center py-8 text-gray-400">Select a child from the Dashboard to view emotional insights.</Card>
      )}

      {loading && <div className="text-center py-8 text-gray-500">Loading insights...</div>}
      {error && <div className="bg-red-50 text-red-700 p-4 rounded-lg">{error}</div>}

      {!loading && selectedChildId && events.length === 0 && (
        <Card className="text-center py-8 text-gray-400">No event data yet. Insights will appear once the child app starts sending data.</Card>
      )}

      {!loading && selectedChildId && events.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {(["Happy", "Sad", "Angry", "Anxious"] as const).map((emotion) => {
              const found = emotionDistribution.find((e) => e.name === emotion);
              return (
                <Card key={emotion} className={`border-l-4 ${getEmotionCardStyle(emotion)}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">{emotion}</p>
                      <p className="text-3xl font-bold text-gray-800">{found?.value ?? 0}%</p>
                      <p className="text-xs text-gray-500 mt-1">Of events</p>
                    </div>
                    <div className="p-3 rounded-lg" style={{ backgroundColor: `${EMOTION_COLORS[emotion]}20` }}>
                      {getEmotionIcon(emotion)}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <Card className={`border-l-4 ${getEmotionCardStyle(dominantEmotion)}`}>
            <div className="flex items-center space-x-4">
              <div className="p-4 rounded-full" style={{ backgroundColor: `${EMOTION_COLORS[dominantEmotion]}20` }}>
                {getEmotionIcon(dominantEmotion)}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Dominant Emotion This Week</h3>
                <p className="text-2xl font-bold mt-1" style={{ color: EMOTION_COLORS[dominantEmotion] }}>
                  {dominantEmotion}
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  Most frequently detected pattern across {events.length} monitored events.
                </p>
              </div>
            </div>
          </Card>

          <ChartWrapper title="Emotional Trend" subtitle="Daily emotional patterns from event data">
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="day" stroke="#6b7280" />
                <YAxis stroke="#6b7280" unit="%" />
                <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px" }} />
                <Legend />
                <Line type="monotone" dataKey="happy" stroke="#34D399" strokeWidth={2} dot={{ fill: "#34D399", r: 4 }} name="Happy" />
                <Line type="monotone" dataKey="sad" stroke="#60A5FA" strokeWidth={2} dot={{ fill: "#60A5FA", r: 4 }} name="Sad" />
                <Line type="monotone" dataKey="angry" stroke="#F87171" strokeWidth={2} dot={{ fill: "#F87171", r: 4 }} name="Angry" />
                <Line type="monotone" dataKey="anxious" stroke="#FBBF24" strokeWidth={2} dot={{ fill: "#FBBF24", r: 4 }} name="Anxious" />
              </LineChart>
            </ResponsiveContainer>
          </ChartWrapper>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartWrapper title="Emotion Distribution" subtitle="Breakdown across all events">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={emotionDistribution}
                    cx="50%" cy="50%"
                    labelLine={false}
                    label={({ name, percent }: { name?: string; percent?: number }) =>
                      `${name ?? ""}: ${((percent ?? 0) * 100).toFixed(0)}%`
                    }
                    outerRadius={100}
                    dataKey="value"
                  >
                    {emotionDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </ChartWrapper>

            <Card className="bg-gradient-to-br from-blue-50 to-indigo-50">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">What You Can Do</h3>
              <ul className="space-y-3">
                {[
                  { color: "bg-yellow-500", title: "Address Anxiety", desc: "If anxiety is dominant, discuss stressors at school or among friends." },
                  { color: "bg-green-500", title: "Encourage Positive Activities", desc: "Activities that correlate with lower risk scores help improve mood." },
                  { color: "bg-blue-500", title: "Open Communication", desc: "Create a safe space for your child to express feelings without judgment." },
                  { color: "bg-red-500", title: "Monitor Anger Trends", desc: "Sudden increases in angry patterns may indicate online conflict." },
                ].map((item, i) => (
                  <li key={i} className="flex items-start space-x-3">
                    <div className={`w-2 h-2 ${item.color} rounded-full mt-2`}></div>
                    <p className="text-gray-700 text-sm"><strong>{item.title}:</strong> {item.desc}</p>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}