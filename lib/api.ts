const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

type AuthResponse = {
  access_token: string;
  // Add other fields as needed
};

type User = {};

type Complaint = {};

type Department = {};

type Message = {};

export interface ReportData {
  message: string;
  totalComplains: number;
  pending: number;
  inProgress: number;
  resolved: number;
  rejected: number;
}

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = `${baseURL}/api`; // Add /api prefix as per main.ts
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("access_token");
    }
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== "undefined") {
      localStorage.setItem("access_token", token);
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== "undefined") {
      localStorage.removeItem("access_token");
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ message: "Network error" }));
      throw new Error(error.message || "Request failed");
    }

    // Handle empty response (e.g., 204 No Content)
    const text = await response.text();
    if (!text) return undefined as unknown as T;
    try {
      return JSON.parse(text);
    } catch {
      // If not valid JSON, return as text
      return text as unknown as T;
    }
  }

  // Auth endpoints - matching auth.controller.ts
  async login(username: string, password: string) {
    return this.request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
  }

  async register(data: { username: string; password: string; role?: string }) {
    return this.request<User>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async registerSuperAdmin(data: { username: string; password: string }) {
    return this.request<User>("/auth/register/superAdmin", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // Complaint endpoints - matching complain.controller.ts
  async getComplaints() {
    const response = await this.request<{
      message: string;
      findComplains: Complaint[];
    }>("/complain");
    return {
      message: response.message,
      complains: response.findComplains, // Map findComplains to complains for consistency
    };
  }

  async getComplaint(trackingNum: string) {
    return this.request<Complaint>(`/complain/${trackingNum}`);
  }

  async createComplaint(data: FormData) {
    const headers: Record<string, string> = {};
    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    // Don't set Content-Type for FormData - let browser set it with boundary
    const response = await fetch(`${this.baseURL}/complain`, {
      method: "POST",
      headers,
      body: data,
    });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ message: "Network error" }));
      throw new Error(error.message || "Request failed");
    }

    return response.json();
  }

  async updateComplaintStatus(id: number, status: string) {
    return this.request<Complaint>(`/complain/${id}`, {
      method: "PUT", // Changed from PATCH to PUT as per controller
      body: JSON.stringify({ status }),
    });
  }

  async deleteComplaint(id: number) {
    return this.request<string>(`/complain/${id}`, {
      method: "DELETE",
    });
  }

  // Department endpoints - matching department.controller.ts
  async getDepartments() {
    return this.request<{ message: string; departments: Department[] }>(
      "/department"
    );
  }

  async createDepartment(data: { name: string; adminId: number }) {
    return this.request<Department>("/department", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async deleteDepartment(id: number) {
    return this.request<string>(`/department/${id}`, {
      method: "DELETE",
    });
  }

  // Message endpoints - matching message.controller.ts
  async getMessages() {
    return this.request<Message[]>("/message");
  }

  async sendMessage(complainId: number, message: string) {
    return this.request<Message>(`/message/${complainId}`, {
      method: "POST",
      body: JSON.stringify({ message }),
    });
  }

  // Report endpoints - matching report.controller.ts
  async getReports() {
    return this.request<ReportData>("/report");
  }

  // User endpoints - matching user.controller.ts
  async getUsers() {
    return this.request<User[]>("/users"); // Note: plural 'users' as per controller
  }

  async getUser(id: number) {
    return this.request<User>(`/users/${id}`);
  }

  async deleteUser(id: number) {
    return this.request<string>(`/users/${id}`, {
      method: "DELETE",
    });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
