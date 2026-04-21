import { useEffect, useState } from "react";
import Card from "../components/Card";
import { AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import { dashboard, Event } from "../services/api";
import { useChild } from "../context/ChildContext";

export default function Conversations() {
  const { selectedChildId } = useChild();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedChildId) return;
    setLoading(true);
    dashboard.getEvents(selectedChildId)
      .then((data) => setEvents(data.filter((e) => e.type === "chat")))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [selectedChildId]);

  const getSeverityLabel = (risk: number) => {
    if (risk >= 0.7) return "High";
    if (risk >= 0.4) return "Medium";
    return "Low";
  };

  const getSeverityColor = (risk: number) => {
    if (risk >= 0.7) return "bg-red-100 text-red-800";
    if (risk >= 0.4) return "bg-yellow-100 text-yellow-800";
    return "bg-green-100 text-green-800";
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-l-red-500">
        <div className="flex items-start space-x-3">
          <AlertTriangle className="text-red-600 mt-1" size={24} />
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Risky Conversations</h3>
            <p className="text-gray-700">
              Conversations flagged by AI as potentially harmful. Click each row for details.
            </p>
          </div>
        </div>
      </Card>

      {!selectedChildId && (
        <Card className="text-center py-8 text-gray-400">Select a child from the Dashboard to view conversations.</Card>
      )}

      {loading && <div className="text-center py-8 text-gray-500">Loading conversations...</div>}
      {error && <div className="bg-red-50 text-red-700 p-4 rounded-lg">{error}</div>}

      {!loading && !error && selectedChildId && (
        <Card>
          {events.length === 0 ? (
            <p className="text-center text-gray-400 py-8">No flagged conversations yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Summary</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Severity</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Time</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700"></th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => (
                    <>
                      <tr
                        key={event._id}
                        className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => setExpandedId(expandedId === event._id ? null : event._id)}
                      >
                        <td className="py-4 px-4">
                          <span className="font-medium text-gray-800 line-clamp-1">{event.summary}</span>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getSeverityColor(event.risk)}`}>
                            {getSeverityLabel(event.risk)}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-gray-600 text-sm">
                          {new Date(event.createdAt).toLocaleString()}
                        </td>
                        <td className="py-4 px-4 text-right">
                          {expandedId === event._id
                            ? <ChevronUp className="text-gray-600" size={20} />
                            : <ChevronDown className="text-gray-600" size={20} />}
                        </td>
                      </tr>
                      {expandedId === event._id && (
                        <tr key={`${event._id}-detail`}>
                          <td colSpan={4} className="bg-gray-50 py-4 px-4">
                            <div className="space-y-3">
                              <div>
                                <p className="text-sm font-semibold text-gray-700 mb-1">Risk Score</p>
                                <p className="text-2xl font-bold text-red-600">{Math.round(event.risk * 100)}%</p>
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-gray-700 mb-2">AI Analysis</p>
                                <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
                                  <p className="text-gray-700 text-sm">{event.summary}</p>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      <Card className="bg-blue-50">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">How to Respond</h3>
        <ul className="space-y-2">
          {[
            "Stay calm and approach your child with understanding",
            "Have an open conversation about online safety",
            "Set clear boundaries and explain the risks",
            "Monitor progress and adjust restrictions as needed",
          ].map((tip, i) => (
            <li key={i} className="flex items-start space-x-2">
              <span className="text-blue-600 font-bold">{i + 1}.</span>
              <span className="text-gray-700">{tip}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}