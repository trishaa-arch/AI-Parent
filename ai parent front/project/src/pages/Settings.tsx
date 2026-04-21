import { useEffect, useState } from "react";
import Card from "../components/Card";
import { Settings as SettingsIcon, User, Bell, Shield, Plus, Copy, Check } from "lucide-react";
import { parent, Child } from "../services/api";

export default function Settings() {
  const [children, setChildren] = useState<Child[]>([]);
  const [newChildName, setNewChildName] = useState("");
  const [addingChild, setAddingChild] = useState(false);
  const [newPin, setNewPin] = useState<{ childId: string; name: string; pin: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    parent.getChildren().then(setChildren).catch(() => {});
  }, []);

  const handleAddChild = async () => {
    if (!newChildName.trim()) return;
    try {
      setAddingChild(true);
      setError("");
      const { childId, pin } = await parent.createChild(newChildName.trim());
      setNewPin({ childId, name: newChildName.trim(), pin });
      setNewChildName("");
      // Refresh children list
      const updated = await parent.getChildren();
      setChildren(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add child");
    } finally {
      setAddingChild(false);
    }
  };

  const copyPin = () => {
    if (newPin) {
      navigator.clipboard.writeText(newPin.pin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-gray-50 to-slate-50 border-l-4 border-l-gray-500">
        <div className="flex items-start space-x-3">
          <SettingsIcon className="text-gray-600 mt-1" size={24} />
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Settings</h3>
            <p className="text-gray-700">Manage your account, children, and notification preferences.</p>
          </div>
        </div>
      </Card>

      {/* Add Child */}
      <Card>
        <div className="flex items-center space-x-3 mb-4">
          <User className="text-blue-600" size={24} />
          <h3 className="text-lg font-semibold text-gray-800">Manage Children</h3>
        </div>

        {/* Existing children */}
        {children.length > 0 && (
          <div className="mb-4 space-y-2">
            {children.map((child) => (
              <div key={child._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-800">{child.name}</p>
                  <p className="text-xs text-gray-400">ID: {child._id}</p>
                </div>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Active</span>
              </div>
            ))}
          </div>
        )}

        {/* New PIN display */}
        {newPin && (
          <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm font-semibold text-yellow-800 mb-2">
              ⚠️ Save this PIN for {newPin.name} — it won't be shown again!
            </p>
            <div className="flex items-center space-x-3">
              <span className="text-3xl font-mono font-bold text-yellow-700 tracking-widest">
                {newPin.pin}
              </span>
              <button
                onClick={copyPin}
                className="flex items-center space-x-1 px-3 py-1 bg-yellow-200 text-yellow-800 rounded-lg hover:bg-yellow-300 transition-colors text-sm"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? "Copied!" : "Copy"}</span>
              </button>
            </div>
            <p className="text-xs text-yellow-600 mt-2">
              Child ID: <span className="font-mono">{newPin.childId}</span>
            </p>
            <p className="text-xs text-yellow-600 mt-1">
              Give this PIN to {newPin.name} to log in on the child app.
            </p>
          </div>
        )}

        {error && <div className="mb-3 text-red-600 text-sm bg-red-50 p-3 rounded-lg">{error}</div>}

        {/* Add child form */}
        <div className="flex space-x-3">
          <input
            type="text"
            placeholder="Child's name"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            value={newChildName}
            onChange={(e) => setNewChildName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddChild()}
          />
          <button
            onClick={handleAddChild}
            disabled={addingChild || !newChildName.trim()}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Plus size={18} />
            <span>{addingChild ? "Adding..." : "Add Child"}</span>
          </button>
        </div>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <div className="flex items-center space-x-3 mb-4">
          <Bell className="text-yellow-600" size={24} />
          <h3 className="text-lg font-semibold text-gray-800">Notification Preferences</h3>
        </div>
        <div className="space-y-4">
          {[
            { label: "High Risk Alerts", desc: "Immediate push notification for high-risk content" },
            { label: "Daily Summary", desc: "Daily activity summary at 8 PM" },
            { label: "Weekly Reports", desc: "Comprehensive weekly report every Sunday" },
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

      {/* Privacy */}
      <Card>
        <div className="flex items-center space-x-3 mb-4">
          <Shield className="text-green-600" size={24} />
          <h3 className="text-lg font-semibold text-gray-800">Privacy & Security</h3>
        </div>
        <div className="p-4 bg-gray-50 rounded-lg">
          <p className="font-medium text-gray-800 mb-2">Data Retention</p>
          <p className="text-sm text-gray-600">
            All monitoring data is encrypted and stored securely in your MongoDB database.
          </p>
        </div>
      </Card>
    </div>
  );
}