import { useEffect, useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";
import Card from "../components/Card";
import ChartWrapper from "../components/ChartWrapper";
import { TrendingUp, AlertCircle } from "lucide-react";
import { dashboard, UsageLog } from "../services/api";
import { useChild } from "../context/ChildContext";

export default function Usage() {
  const { selectedChildId } = useChild();
  const [activity, setActivity] = useState<UsageLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedChildId) return;
    setLoading(true);
    dashboard.getActivity(selectedChildId)
      .then(setActivity)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [selectedChildId]);

  // Build hourly usage from today's logs
  const todayLogs = activity.filter((log) => {
    const logDate = new Date(log.startTime);
    const today = new Date();
    return logDate.toDateString() === today.toDateString();
  });

  const hourlyData = Array.from({ length: 24 }, (_, hour) => ({
    hour: `${hour.toString().padStart(2, "0")}:00`,
    usage: todayLogs
      .filter((log) => new Date(log.startTime).getHours() === hour)
      .reduce((sum, log) => sum + log.durationInMinutes, 0),
  }));

  const spikeThreshold = 60; // 60 min in an hour = spike
  const spikes = hourlyData.filter((d) => d.usage >= spikeThreshold);

  const totalMinutes = activity.reduce((sum, log) => sum + log.durationInMinutes, 0);
  const avgDailyMinutes = totalMinutes > 0 ? Math.round(totalMinutes / 7) : 0;

  const peakHour = hourlyData.reduce((max, d) => (d.usage > max.usage ? d : max), hourlyData[0]);

  return (
    <div className="space-y-6">
      {!selectedChildId && (
        <Card className="text-center py-8 text-gray-400">Select a child from the Dashboard to view usage.</Card>
      )}

      {loading && <div className="text-center py-8 text-gray-500">Loading usage data...</div>}
      {error && <div className="bg-red-50 text-red-700 p-4 rounded-lg">{error}</div>}

      {!loading && selectedChildId && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-l-4 border-l-orange-500">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Spikes Today</p>
                  <p className="text-3xl font-bold text-orange-600">{spikes.length}</p>
                  <p className="text-xs text-gray-500 mt-1">Above 60 min/hour</p>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg">
                  <TrendingUp className="text-orange-600" size={24} />
                </div>
              </div>
            </Card>

            <Card className="border-l-4 border-l-red-500">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Peak Usage Time</p>
                  <p className="text-3xl font-bold text-red-600">{peakHour?.hour || "--"}</p>
                  <p className="text-xs text-gray-500 mt-1">Highest activity today</p>
                </div>
                <div className="p-3 bg-red-50 rounded-lg">
                  <AlertCircle className="text-red-600" size={24} />
                </div>
              </div>
            </Card>

            <Card className="border-l-4 border-l-blue-500">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Avg Daily Usage</p>
                  <p className="text-3xl font-bold text-blue-600">{(avgDailyMinutes / 60).toFixed(1)}h</p>
                  <p className="text-xs text-gray-500 mt-1">Per day this week</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <TrendingUp className="text-blue-600" size={24} />
                </div>
              </div>
            </Card>
          </div>

          <ChartWrapper
            title="Hourly Usage Pattern — Today"
            subtitle="Minutes of activity per hour — spikes indicate heavy usage periods"
          >
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={hourlyData}>
                <defs>
                  <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="hour" stroke="#6b7280" tick={{ fontSize: 11 }} interval={2} />
                <YAxis stroke="#6b7280" unit=" min" />
                <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px" }} />
                <ReferenceLine
                  y={spikeThreshold}
                  stroke="#ef4444"
                  strokeDasharray="5 5"
                  label={{ value: "Spike Threshold", position: "right", fill: "#ef4444", fontSize: 12 }}
                />
                <Area type="monotone" dataKey="usage" stroke="#3b82f6" strokeWidth={2} fill="url(#colorUsage)" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartWrapper>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-gradient-to-br from-orange-50 to-red-50">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center space-x-2">
                <AlertCircle className="text-orange-600" size={20} />
                <span>Spike Analysis</span>
              </h3>
              {spikes.length === 0 ? (
                <p className="text-gray-500 text-sm">No spikes detected today.</p>
              ) : (
                <div className="space-y-3">
                  <p className="text-gray-700">
                    <strong className="text-orange-600">{spikes.length} spike periods</strong> detected today.
                  </p>
                  <div className="bg-white p-4 rounded-lg">
                    <p className="text-sm font-semibold text-gray-700 mb-2">Peak Times:</p>
                    <ul className="space-y-1">
                      {spikes.slice(0, 5).map((spike, idx) => (
                        <li key={idx} className="text-sm text-gray-600 flex justify-between">
                          <span>{spike.hour}</span>
                          <span className="font-medium text-orange-600">{spike.usage} min</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-indigo-50">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent App Usage</h3>
              {activity.length === 0 ? (
                <p className="text-gray-400 text-sm">No usage data yet.</p>
              ) : (
                <ul className="space-y-2">
                  {activity.slice(0, 6).map((log) => (
                    <li key={log._id} className="flex items-center justify-between text-sm">
                      <span className="font-medium text-gray-700">{log.appName}</span>
                      <span className="text-gray-500">{log.durationInMinutes} min</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}