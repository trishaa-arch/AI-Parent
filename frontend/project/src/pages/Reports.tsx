import { useEffect, useState } from "react";
import Card from "../components/Card";
import { Download, FileText, CheckCircle, AlertTriangle } from "lucide-react";
import { dashboard, WeeklyReport } from "../services/api";
import { useChild } from "../context/ChildContext";

export default function Reports() {
  const { selectedChildId } = useChild();
  const [report, setReport] = useState<WeeklyReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedChildId) return;
    setLoading(true);
    dashboard.getWeeklyReport(selectedChildId)
      .then(setReport)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [selectedChildId]);

  const getRiskScoreColor = (score: number) => {
    if (score >= 0.7) return "text-red-600";
    if (score >= 0.4) return "text-yellow-600";
    return "text-green-600";
  };

  const formatWeek = (start: string, end: string) => {
    const s = new Date(start).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const e = new Date(end).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    return `Week of ${s} – ${e}`;
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-l-4 border-l-indigo-500">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Weekly Reports</h3>
            <p className="text-gray-700">
              Comprehensive weekly summaries generated every Sunday. Reports include screen time, risk scores, and AI recommendations.
            </p>
          </div>
          <FileText className="text-indigo-600" size={32} />
        </div>
      </Card>

      {!selectedChildId && (
        <Card className="text-center py-8 text-gray-400">Select a child from the Dashboard to view reports.</Card>
      )}

      {loading && <div className="text-center py-8 text-gray-500">Loading report...</div>}
      {error && <div className="bg-red-50 text-red-700 p-4 rounded-lg">{error}</div>}

      {!loading && selectedChildId && !report && (
        <Card className="text-center py-10">
          <FileText className="mx-auto text-gray-300 mb-3" size={48} />
          <p className="text-gray-500 font-medium">No weekly report yet</p>
          <p className="text-gray-400 text-sm mt-1">Reports are generated every Sunday automatically.</p>
        </Card>
      )}

      {!loading && report && (
        <Card className="hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-3">
                <h4 className="text-lg font-semibold text-gray-800">
                  {formatWeek(report.weekStart, report.weekEnd)}
                </h4>
                <span className={`text-2xl font-bold ${getRiskScoreColor(report.avgRisk)}`}>
                  Risk: {Math.round(report.avgRisk * 100)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600">Total Screen Time</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {(report.totalScreenTime / 60).toFixed(1)}h
                  </p>
                  <p className="text-xs text-gray-400">{report.totalScreenTime} minutes</p>
                </div>
                <div className="bg-red-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600">Avg Risk Score</p>
                  <p className={`text-2xl font-bold ${getRiskScoreColor(report.avgRisk)}`}>
                    {Math.round(report.avgRisk * 100)} / 100
                  </p>
                </div>
              </div>

              {report.recommendations.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">AI Recommendations:</p>
                  <ul className="space-y-1">
                    {report.recommendations.map((rec, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <CheckCircle size={16} className="text-blue-500 mt-0.5 shrink-0" />
                        <span className="text-sm text-gray-600">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <button
              onClick={() => window.print()}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors ml-4 shrink-0"
            >
              <Download size={18} />
              <span className="font-medium">Print</span>
            </button>
          </div>
        </Card>
      )}

      {/* Recommended actions derived from report */}
      {report && report.recommendations.length > 0 && (
        <>
          <Card className="bg-gradient-to-r from-orange-50 to-red-50">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="text-orange-600 mt-1" size={24} />
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-1">Recommended Actions</h3>
                <p className="text-gray-700">Based on this week's AI analysis.</p>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {report.recommendations.map((rec, idx) => (
              <Card key={idx} className="border-l-4 border-l-orange-400">
                <p className="text-gray-700 text-sm leading-relaxed">{rec}</p>
              </Card>
            ))}
          </div>
        </>
      )}

      <Card>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Report Settings</h3>
        <div className="space-y-4">
          {[
            { label: "Weekly Reports", desc: "Generated automatically every Sunday" },
            { label: "Instant Alerts", desc: "Sent immediately for high-risk activities" },
            { label: "Emotional Analysis", desc: "Included in weekly report summaries" },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-800">{item.label}</p>
                <p className="text-sm text-gray-600">{item.desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}