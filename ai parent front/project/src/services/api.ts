
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

// ─── Token helpers ────────────────────────────────────────────────────────────

export const saveToken = (token: string) => localStorage.setItem("auth_token", token);
export const getToken = () => localStorage.getItem("auth_token");
export const clearToken = () => localStorage.removeItem("auth_token");

// ─── Base fetch wrapper ───────────────────────────────────────────────────────

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const json = await res.json();

  if (!res.ok) {
    throw new Error(json.message || "Request failed");
  }

  return json.data as T;
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Child {
  _id: string;
  name: string;
  role: "child";
  parentId: string;
  createdAt: string;
}

export interface UsageLog {
  _id: string;
  childId: string;
  appName: string;
  startTime: string;
  endTime: string;
  durationInMinutes: number;
  createdAt: string;
}

export interface Event {
  _id: string;
  childId: string;
  type: "chat" | "usage" | "alert";
  risk: number;
  summary: string;
  createdAt: string;
}

export interface ChildSummary {
  totalScreenTimeToday: number;
  avgRisk: number;
  alertCount: number;
  recentEventCount: number;
}

export interface WeeklyReport {
  _id: string;
  childId: string;
  weekStart: string;
  weekEnd: string;
  avgRisk: number;
  totalScreenTime: number;
  recommendations: string[];
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const auth = {
  registerParent: async (name: string, email: string, password: string) => {
    return request<{ parentId: string }>("/auth/parent/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
  },

  loginParent: async (email: string, password: string) => {
    const data = await request<{ token: string }>("/auth/parent/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    saveToken(data.token);
    return data;
  },

  loginChild: async (childId: string, pin: string) => {
    const data = await request<{ token: string }>("/auth/child/login", {
      method: "POST",
      body: JSON.stringify({ childId, pin }),
    });
    saveToken(data.token);
    return data;
  },

  logout: () => {
    clearToken();
  },
};

// ─── Parent ───────────────────────────────────────────────────────────────────

export const parent = {
  createChild: async (name: string) => {
    return request<{ childId: string; pin: string }>("/parent/create-child", {
      method: "POST",
      body: JSON.stringify({ name }),
    });
  },

  getChildren: async () => {
    return request<Child[]>("/parent/children");
  },
};

// ─── Dashboard ────────────────────────────────────────────────────────────────

export const dashboard = {
  getSummary: async (childId: string) => {
    return request<ChildSummary>(`/dashboard/child/${childId}/summary`);
  },

  getActivity: async (childId: string, limit = 50, skip = 0) => {
    return request<UsageLog[]>(
      `/dashboard/child/${childId}/activity?limit=${limit}&skip=${skip}`
    );
  },

  getEvents: async (childId: string) => {
    return request<Event[]>(`/dashboard/child/${childId}/events`);
  },

  getWeeklyReport: async (childId: string) => {
    return request<WeeklyReport | null>(`/dashboard/child/${childId}/report`);
  },
};

export const loadChildDashboard = async (childId: string) => {
  const [summary, activity, events, report] = await Promise.all([
    dashboard.getSummary(childId),
    dashboard.getActivity(childId),
    dashboard.getEvents(childId),
    dashboard.getWeeklyReport(childId),
  ]);
  return { summary, activity, events, report };
};