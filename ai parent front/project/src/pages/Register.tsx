import { useState, useEffect, useCallback } from "react";
import { auth } from "../services/api";

interface RegisterProps {
  onSwitchToLogin: () => void;
}

export default function Register({ onSwitchToLogin }: RegisterProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validate = useCallback(() => {
    setNameError(name.trim() ? "" : name ? "Full name is required." : "");
    setEmailError(!email ? "" : !emailRegex.test(email) ? "Enter a valid email address." : "");
    setPasswordError(!password ? "" : password.length < 6 ? "Password must be at least 6 characters." : "");
  }, [name, email, password]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    validate();
  }, [validate]);

  const isFormValid = name.trim() && emailRegex.test(email) && password.length >= 6;

  const getInputStyle = (error: string, value: string) => {
    if (!value) return "border-gray-300 focus:ring-purple-500";
    if (error) return "border-red-500 focus:ring-red-500";
    return "border-green-500 focus:ring-green-500";
  };

  const handleRegister = async () => {
    if (!isFormValid) return;
    try {
      setLoading(true);
      await auth.registerParent(name, email, password);
      onSwitchToLogin();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-100">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Parent Register</h2>

        <input
          type="text"
          placeholder="Full Name"
          className={`w-full mb-1 p-3 border rounded-lg focus:ring-2 ${getInputStyle(nameError, name)}`}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        {nameError && <p className="text-red-500 text-xs mb-3">{nameError}</p>}

        <input
          type="email"
          placeholder="Email"
          className={`w-full mb-1 p-3 border rounded-lg focus:ring-2 ${getInputStyle(emailError, email)}`}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {emailError && <p className="text-red-500 text-xs mb-3">{emailError}</p>}

        <input
          type="password"
          placeholder="Password"
          className={`w-full mb-1 p-3 border rounded-lg focus:ring-2 ${getInputStyle(passwordError, password)}`}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {passwordError && <p className="text-red-500 text-xs mb-4">{passwordError}</p>}

        <button
          onClick={handleRegister}
          disabled={!isFormValid || loading}
          className={`w-full py-3 rounded-lg font-semibold transition-colors ${
            !isFormValid || loading
              ? "bg-gray-400 text-white cursor-not-allowed"
              : "bg-purple-600 text-white hover:bg-purple-700"
          }`}
        >
          {loading ? "Registering..." : "Register"}
        </button>

        <p className="text-center text-sm text-gray-600 mt-4">
          Already have an account?{" "}
          <button onClick={onSwitchToLogin} className="text-purple-600 font-medium">
            Login
          </button>
        </p>
      </div>
    </div>
  );
}