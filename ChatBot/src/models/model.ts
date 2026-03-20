// Core Models
export interface MenuItem {
  icon: string;
  label: string;
  route: string;
  active: boolean;
}

export interface StatCard {
  icon: string;
  label: string;
  value: string;
  subValue: string;
  trend: number;
  trendUp: boolean;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  dueDate: string;
  startDate: string;
  status: 'Completed' | 'Delayed' | 'At risk' | 'On going' | 'Planning';
  progress: number;
  assignedTo: User[];
  priority: 'High' | 'Medium' | 'Low';
  budget?: number;
  timeSpent?: number;
  estimatedTime?: number;
  category?: string;
  tags?: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Manager' | 'Developer' | 'Designer' | 'Tester';
  avatar?: string;
  department?: string;
  joinDate?: string;
  status: 'Active' | 'Inactive' | 'On Leave';
  projectsAssigned?: number;
  hoursLogged?: number;
}

export interface TimeLog {
  id: string;
  userId: string;
  userName: string;
  projectId: string;
  projectName: string;
  date: string;
  hours: number;
  description: string;
  taskType: 'Development' | 'Design' | 'Testing' | 'Meeting' | 'Documentation' | 'Other';
  billable: boolean;
}

export interface Resource {
  id: string;
  name: string;
  type: 'Human' | 'Equipment' | 'Software';
  availability: number; // percentage
  currentProjects: string[];
  skillSet?: string[];
  costPerHour?: number;
  utilizationRate?: number;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  phases: TemplatePhase[];
  estimatedDuration: number; // in days
  defaultResources: string[];
  createdDate: string;
  usageCount: number;
}

export interface TemplatePhase {
  id: string;
  name: string;
  description: string;
  duration: number; // in days
  tasks: TemplateTask[];
  dependencies?: string[];
}

export interface TemplateTask {
  id: string;
  name: string;
  description: string;
  estimatedHours: number;
  requiredSkills: string[];
  priority: 'High' | 'Medium' | 'Low';
}

export interface ProgressData {
  label: string;
  percentage: number;
  description: string;
  count?: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  timestamp: string;
  read: boolean;
  link?: string;
}

export interface DashboardStats {
  totalRevenue: number;
  projectsCompleted: number;
  totalProjects: number;
  totalHoursSpent: number;
  estimatedHours: number;
  activeUsers: number;
  totalUsers: number;
  revenueTrend: number;
  projectsTrend: number;
  hoursTrend: number;
  usersTrend: number;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
  }[];
}