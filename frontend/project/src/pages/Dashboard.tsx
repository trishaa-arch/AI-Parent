import { useEffect, useState, useCallback } from "react";
import {
  LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";
import Card from "../components/Card";
import ChartWrapper from "../components/ChartWrapper";
import { AlertCircle, Clock, Activity, Brain, ChevronDown } from "lucide-react";
import { parent, loadChildDashboard, Child, ChildSummary, UsageLog, Event } from "../services/api";
import { useChild } from "../context/ChildContext";

const APP_COLORS = ["#60A5FA", "#34D399", "#FBBF24", "#F87171", "#A78BFA"];

const DEMO_DAILY = [
  { day: "Mon", hours: 3.2 }, { day: "Tue", hours: 4.5 },
  { day: "Wed", hours: 2.8 }, { day: "Thu", hours: 5.1 },
  { day: "Fri", hours: 6.3 }, { day: "Sat", hours: 4.0 }, { day: "Sun", hours: 3.7 },
];
const DEMO_APPS = [
  { name: "Instagram", value: 120 }, { name: "YouTube", value: 90 },
  { name: "WhatsApp", value: 60 }, { name: "Gaming", value: 45 },
];
const DEMO_SUMMARY: ChildSummary = {
  totalScreenTimeToday: 185,
  avgRisk: 0.42,
  alertCount: 2,
  recentEventCount: 8,
};

const renderCustomLabel = ({ name, percent }: { name?: string; percent?: number }) =>
  `${name ?? ""}: ${((percent ?? 0) * 100).toFixed(0)}%`;

export default function Dashboard() {
  const { selectedChildId, setSelectedChildId } = useChild();
  const [children, setChildren] = useState<Child[]>([]);
  const [summary, setSummary] = useState<ChildSummary | null>(null);
  const [activity, setActivity] = useState<UsageLog[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showChildMenu, setShowChildMenu] = useState(false);

  const loadChildren = useCallback(() => {
    parent.getChildren().then((kids) => {
      setChildren(kids);
      if (kids.length > 0 && !selectedChildId) {
        setSelectedChildId(kids[0]._id);
      }
    }).catch(() => {});
  }, [selectedChildId, setSelectedChildId]);

  useEffect(() => {
    loadChildren();
  }, [loadChildren]);

  useEffect(() => {
    if (!selectedChildId) return;
    setLoading(true);
    setError("");
    loadChildDashboard(selectedChildId)
      .then(({ summary, activity, events }) => {
        setSummary(summary);
        setActivity(activity);
        setEvents(events);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setLoading(false));
  }, [selectedChildId]);

  const selectedChild = children.find((c) => c._id === selectedChildId);

  const hasRealActivity = activity.length > 0;
  const hasRealSummary = summary !== null;
  const displaySummary = hasRealSummary ? summary : (selectedChildId ? DEMO_SUMMARY : null);

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const realDailyUsage = days.map((day, i) => ({
    day,
    hours: parseFloat(
      (activity.filter((log) => new Date(log.startTime).getDay() === i)
        .reduce((sum, log) => sum + log.durationInMinutes, 0) / 60).toFixed(1)
    ),
  }));
  const dailyUsage = hasRealActivity ? realDailyUsage : DEMO_DAILY;

  const realAppData = Object.entries(
    activity.reduce((acc: Record<string, number>, log) => {
      acc[log.appName] = (acc[log.appName] || 0) + log.durationInMinutes;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5);
  const appChartData = hasRealActivity ? realAppData : (selectedChildId ? DEMO_APPS : []);

  const highRiskEvents = events.filter((e) => e.risk >= 0.7);

  const getRiskColor = (score: number) => {
    if (score >= 0.7) return "text-red-600 bg-red-50";
    if (score >= 0.4) return "text-yellow-600 bg-yellow-50";
    return "text-green-600 bg-green-50";
  };

  return (
    <div className="space-y-6">
      <div className="relative inline-block">
        <button
          onClick={() => setShowChildMenu(!showChildMenu)}
          className="flex items-center space-x-2 bg-white border border-gray-300 px-4 py-2 rounded-lg shadow-sm hover:bg-gray-50 transition-colors"
        >
          <span className="font-medium text-gray-800">
            {selectedChild ? selectedChild.name : "Select child"}
          </span>
          <ChevronDown size={16} className="text-gray-500" />
        </button>
        {showChildMenu && (
          <div className="absolute top-full mt-1 left-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[160px]">
            {children.length === 0 && (
              <p className="px-4 py-3 text-sm text-gray-500">No children added yet</p>
            )}
            {children.map((child) => (
              <button
                key={child._id}
                onClick={() => {
                  setSelectedChildId(child._id);
                  setShowChildMenu(false);
                }}
                className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-50 transition-colors ${
                  child._id === selectedChildId ? "font-semibold text-blue-600" : "text-gray-700"
                }`}
              >
                {child.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {!hasRealActivity && selectedChildId && (
        <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg inline-block">
          ⚠️ Showing demo data — real data will appear once the child app starts sending activity
        </div>
      )}

      {loading && <div className="text-center py-12 text-gray-500">Loading dashboard...</div>}
      {error && <div className="bg-red-50 text-red-700 p-4 rounded-lg">{error}</div>}

      {!loading && displaySummary && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-l-4 border-l-red-500">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Avg Risk Score</p>
                  <p className={`text-3xl font-bold ${getRiskColor(displaySummary.avgRisk)}`}>
                    {Math.round(displaySummary.avgRisk * 100)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Out of 100</p>
                </div>
                <div className="p-3 bg-red-50 rounded-lg">
                  <AlertCircle className="text-red-600" size={24} />
                </div>
              </div>
            </Card>

            <Card className="border-l-4 border-l-blue-500">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Screen Time Today</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {(displaySummary.totalScreenTimeToday / 60).toFixed(1)}h
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{displaySummary.totalScreenTimeToday} minutes</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <Clock className="text-blue-600" size={24} />
                </div>
              </div>
            </Card>

            <Card className="border-l-4 border-l-orange-500">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Alerts This Week</p>
                  <p className="text-3xl font-bold text-orange-600">{displaySummary.alertCount}</p>
                  <p className="text-xs text-gray-500 mt-1">High risk events</p>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg">
                  <Activity className="text-orange-600" size={24} />
                </div>
              </div>
            </Card>

            <Card className="border-l-4 border-l-purple-500">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Events</p>
                  <p className="text-3xl font-bold text-purple-600">{displaySummary.recentEventCount}</p>
                  <p className="text-xs text-gray-500 mt-1">Monitored recently</p>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                  <Brain className="text-purple-600" size={24} />
                </div>
              </div>
            </Card>
          </div>

          {highRiskEvents.length > 0 && (
            <Card className="bg-red-50 border-l-4 border-l-red-500">
              <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center space-x-2">
                <AlertCircle className="text-red-600" size={20} />
                <span>Recent High-Risk Events</span>
              </h3>
              <div className="space-y-2">
                {highRiskEvents.slice(0, 3).map((event) => (
                  <div key={event._id} className="bg-white p-3 rounded-lg border border-red-200">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-700">{event.summary}</p>
                      <span className="text-xs font-semibold text-red-600 ml-4 shrink-0">
                        Risk: {Math.round(event.risk * 100)}%
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{new Date(event.createdAt).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartWrapper title="Daily Screen Time" subtitle="Hours per day this week">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyUsage}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="day" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px" }} />
                  <Line type="monotone" dataKey="hours" stroke="#3b82f6" strokeWidth={3} dot={{ fill: "#3b82f6", r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </ChartWrapper>

            <ChartWrapper title="Top Apps by Usage" subtitle="Minutes spent per app">
              {appChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={appChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={renderCustomLabel}
                      outerRadius={100}
                      dataKey="value"
                    >
                      {appChartData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={APP_COLORS[index % APP_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => [`${val} min`, "Usage"]} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-gray-400">
                  No app usage data yet
                </div>
              )}
            </ChartWrapper>
          </div>
        </>
      )}

      {!loading && !selectedChildId && children.length === 0 && (
        <Card className="text-center py-12">
          <p className="text-gray-500 text-lg">No children added yet.</p>
          <p className="text-gray-400 text-sm mt-2">Go to Settings to add a child.</p>
        </Card>
      )}
    </div>
  );
}