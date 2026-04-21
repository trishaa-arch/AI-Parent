import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Conversations from "./pages/Conversations";
import Usage from "./pages/Usage";
import EmotionalInsights from "./pages/EmotionalInsights";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { getToken, clearToken } from "./services/api";
import { ChildContext } from "./context/ChildContext";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!getToken());
  const [authPage, setAuthPage] = useState<"login" | "register">("login");
  const [successMessage, setSuccessMessage] = useState("");
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);

  const handleLogout = () => {
    clearToken();
    setIsLoggedIn(false);
    setAuthPage("login");
    setSelectedChildId(null);
  };

  const getPageTitle = () => {
    switch (currentPage) {
      case "dashboard":     return "Dashboard";
      case "conversations": return "Risky Conversations";
      case "usage":         return "Usage & Addiction Spikes";
      case "emotional":     return "Emotional Insights";
      case "reports":       return "Reports";
      case "settings":      return "Settings";
      default:              return "Dashboard";
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":     return <Dashboard />;
      case "conversations": return <Conversations />;
      case "usage":         return <Usage />;
      case "emotional":     return <EmotionalInsights />;
      case "reports":       return <Reports />;
      case "settings":      return <Settings />;
      default:              return <Dashboard />;
    }
  };

  if (!isLoggedIn) {
    return authPage === "login" ? (
      <Login
        key="login"
        onLogin={() => setIsLoggedIn(true)}
        onSwitchToRegister={() => setAuthPage("register")}
        successMessage={successMessage}
        clearSuccess={() => setSuccessMessage("")}
      />
    ) : (
      <Register
        key="register"
        onSwitchToLogin={() => {
          setSuccessMessage("Registration successful! Please login.");
          setAuthPage("login");
        }}
      />
    );
  }

  return (
    <ChildContext.Provider value={{ selectedChildId, setSelectedChildId }}>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex">
        <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
        <div className="flex-1 flex flex-col">
          <Header title={getPageTitle()} />
          <div className="flex justify-end px-8 pt-4">
            <button
              onClick={handleLogout}
              className="text-sm bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
            >
              Logout
            </button>
          </div>
          <main className="flex-1 overflow-y-auto p-8">{renderPage()}</main>
        </div>
      </div>
    </ChildContext.Provider>
  );
}

export default App;