export interface User {
  id: number
  username: string
  role: "superAdmin" | "admin" | "user"
  superAdminId?: number
}

export interface Department {
  id: number
  name: string
  adminId: number
}

export interface Complaint {
  id: number
  fullName: string
  email: string
  phoneNum: string
  model: string
  snNum: string
  details?: string
  fileUrl?: string
  status: "Pending" | "Resolved" | "Rejected" | "In Progress"
  trackingNum: string
  departmentId: number
  departmentName?: string
  userId: number
  createdAt: string
  updatedAt: string
  messages?: Message[]
}

export interface Message {
  id: number
  message: string
  senderId: number
  complainId: number
  createdAt: string
  sender?: User
}

export interface AuthResponse {
  message: string
  access_token: string
  role: string
}

export interface ReportData {
  message: string
  totalComplains: number
  pending: number
  inProgress: number
  resolved: number
  rejected: number
}

export interface CreateComplaintData {
  fullName: string
  email: string
  phoneNum: string
  model: string
  snNum: string
  details?: string
  departmentId: number
  file?: File
}
