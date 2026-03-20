import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Project, User, TimeLog, Resource, ProjectTemplate, DashboardStats } from '../models/model'

@Injectable({
  providedIn: 'root'
})
export class DataService {
  // Mock data subjects
  private projectsSubject = new BehaviorSubject<Project[]>(this.generateMockProjects());
  private usersSubject = new BehaviorSubject<User[]>(this.generateMockUsers());
  private timeLogsSubject = new BehaviorSubject<TimeLog[]>(this.generateMockTimeLogs());
  private resourcesSubject = new BehaviorSubject<Resource[]>(this.generateMockResources());
  private templatesSubject = new BehaviorSubject<ProjectTemplate[]>(this.generateMockTemplates());

  // Observables
  projects$ = this.projectsSubject.asObservable();
  users$ = this.usersSubject.asObservable();
  timeLogs$ = this.timeLogsSubject.asObservable();
  resources$ = this.resourcesSubject.asObservable();
  templates$ = this.templatesSubject.asObservable();

  constructor() {}

  // Dashboard Stats
  getDashboardStats(): DashboardStats {
    const projects = this.projectsSubject.value;
    const users = this.usersSubject.value;
    const timeLogs = this.timeLogsSubject.value;

    return {
      totalRevenue: 53900,
      projectsCompleted: projects.filter(p => p.status === 'Completed').length,
      totalProjects: projects.length,
      totalHoursSpent: timeLogs.reduce((sum, log) => sum + log.hours, 0),
      estimatedHours: 1300,
      activeUsers: users.filter(u => u.status === 'Active').length,
      totalUsers: users.length,
      revenueTrend: 40,
      projectsTrend: -10,
      hoursTrend: 4,
      usersTrend: 2
    };
  }

  // Projects
  getProjects(): Project[] {
    return this.projectsSubject.value;
  }

  getProjectById(id: string): Project | undefined {
    return this.projectsSubject.value.find(p => p.id === id);
  }

  addProject(project: Project): void {
    const projects = [...this.projectsSubject.value, project];
    this.projectsSubject.next(projects);
  }

  updateProject(id: string, updates: Partial<Project>): void {
    const projects = this.projectsSubject.value.map(p => 
      p.id === id ? { ...p, ...updates } : p
    );
    this.projectsSubject.next(projects);
  }

  deleteProject(id: string): void {
    const projects = this.projectsSubject.value.filter(p => p.id !== id);
    this.projectsSubject.next(projects);
  }

  // Users
  getUsers(): User[] {
    return this.usersSubject.value;
  }

  getUserById(id: string): User | undefined {
    return this.usersSubject.value.find(u => u.id === id);
  }

  addUser(user: User): void {
    const users = [...this.usersSubject.value, user];
    this.usersSubject.next(users);
  }

  updateUser(id: string, updates: Partial<User>): void {
    const users = this.usersSubject.value.map(u => 
      u.id === id ? { ...u, ...updates } : u
    );
    this.usersSubject.next(users);
  }

  deleteUser(id: string): void {
    const users = this.usersSubject.value.filter(u => u.id !== id);
    this.usersSubject.next(users);
  }

  // Time Logs
  getTimeLogs(): TimeLog[] {
    return this.timeLogsSubject.value;
  }

  addTimeLog(log: TimeLog): void {
    const logs = [...this.timeLogsSubject.value, log];
    this.timeLogsSubject.next(logs);
  }

  updateTimeLog(id: string, updates: Partial<TimeLog>): void {
    const logs = this.timeLogsSubject.value.map(l => 
      l.id === id ? { ...l, ...updates } : l
    );
    this.timeLogsSubject.next(logs);
  }

  deleteTimeLog(id: string): void {
    const logs = this.timeLogsSubject.value.filter(l => l.id !== id);
    this.timeLogsSubject.next(logs);
  }

  // Resources
  getResources(): Resource[] {
    return this.resourcesSubject.value;
  }

  addResource(resource: Resource): void {
    const resources = [...this.resourcesSubject.value, resource];
    this.resourcesSubject.next(resources);
  }

  updateResource(id: string, updates: Partial<Resource>): void {
    const resources = this.resourcesSubject.value.map(r => 
      r.id === id ? { ...r, ...updates } : r
    );
    this.resourcesSubject.next(resources);
  }

  // Templates
  getTemplates(): ProjectTemplate[] {
    return this.templatesSubject.value;
  }

  getTemplateById(id: string): ProjectTemplate | undefined {
    return this.templatesSubject.value.find(t => t.id === id);
  }

  // Mock Data Generators
  private generateMockProjects(): Project[] {
    const users = this.generateMockUsers();
    return [
      {
        id: '1',
        name: 'Helios web development',
        description: 'Complete website redesign and development for Helios Corporation',
        dueDate: '2024-01-25',
        startDate: '2023-11-01',
        status: 'Completed',
        progress: 100,
        assignedTo: [users[0], users[1]],
        priority: 'High',
        budget: 45000,
        timeSpent: 280,
        estimatedTime: 300,
        category: 'Web Development',
        tags: ['React', 'Node.js', 'AWS']
      },
      {
        id: '2',
        name: 'Danscale AI app',
        description: 'AI-powered mobile application for data analytics',
        dueDate: '2024-01-25',
        startDate: '2023-12-01',
        status: 'Delayed',
        progress: 65,
        assignedTo: [users[2], users[3]],
        priority: 'High',
        budget: 75000,
        timeSpent: 320,
        estimatedTime: 400,
        category: 'Mobile Development',
        tags: ['Python', 'TensorFlow', 'Flutter']
      },
      {
        id: '3',
        name: 'Media channel branding',
        description: 'Complete branding package for new media channel',
        dueDate: '2024-01-25',
        startDate: '2024-01-05',
        status: 'At risk',
        progress: 40,
        assignedTo: [users[4]],
        priority: 'Medium',
        budget: 25000,
        timeSpent: 85,
        estimatedTime: 150,
        category: 'Design',
        tags: ['Branding', 'UI/UX']
      },
      {
        id: '4',
        name: 'Cortus iOS app development',
        description: 'Native iOS application for task management',
        dueDate: '2024-01-25',
        startDate: '2023-10-15',
        status: 'Completed',
        progress: 100,
        assignedTo: [users[1], users[2]],
        priority: 'High',
        budget: 55000,
        timeSpent: 380,
        estimatedTime: 350,
        category: 'Mobile Development',
        tags: ['Swift', 'iOS', 'Firebase']
      },
      {
        id: '5',
        name: 'Website builder development',
        description: 'Drag-and-drop website builder platform',
        dueDate: '2024-01-25',
        startDate: '2023-09-01',
        status: 'Completed',
        progress: 100,
        assignedTo: [users[0], users[3], users[5]],
        priority: 'High',
        budget: 95000,
        timeSpent: 520,
        estimatedTime: 500,
        category: 'Web Development',
        tags: ['React', 'GraphQL', 'PostgreSQL']
      },
      {
        id: '6',
        name: 'E-commerce platform migration',
        description: 'Migration from legacy system to modern microservices',
        dueDate: '2024-03-15',
        startDate: '2024-01-10',
        status: 'On going',
        progress: 35,
        assignedTo: [users[0], users[1], users[3]],
        priority: 'High',
        budget: 120000,
        timeSpent: 180,
        estimatedTime: 600,
        category: 'Backend Development',
        tags: ['Microservices', 'Docker', 'Kubernetes']
      }
    ];
  }

  private generateMockUsers(): User[] {
    return [
      {
        id: '1',
        name: 'Sarah Johnson',
        email: 'sarah.johnson@company.com',
        role: 'Developer',
        avatar: 'https://i.pravatar.cc/150?img=1',
        department: 'Engineering',
        joinDate: '2022-03-15',
        status: 'Active',
        projectsAssigned: 3,
        hoursLogged: 480
      },
      {
        id: '2',
        name: 'Michael Chen',
        email: 'michael.chen@company.com',
        role: 'Developer',
        avatar: 'https://i.pravatar.cc/150?img=2',
        department: 'Engineering',
        joinDate: '2021-07-20',
        status: 'Active',
        projectsAssigned: 4,
        hoursLogged: 620
      },
      {
        id: '3',
        name: 'Emily Rodriguez',
        email: 'emily.rodriguez@company.com',
        role: 'Manager',
        avatar: 'https://i.pravatar.cc/150?img=3',
        department: 'Project Management',
        joinDate: '2020-01-10',
        status: 'Active',
        projectsAssigned: 5,
        hoursLogged: 540
      },
      {
        id: '4',
        name: 'David Kim',
        email: 'david.kim@company.com',
        role: 'Designer',
        avatar: 'https://i.pravatar.cc/150?img=4',
        department: 'Design',
        joinDate: '2022-09-05',
        status: 'Active',
        projectsAssigned: 2,
        hoursLogged: 320
      },
      {
        id: '5',
        name: 'Jessica Williams',
        email: 'jessica.williams@company.com',
        role: 'Designer',
        avatar: 'https://i.pravatar.cc/150?img=5',
        department: 'Design',
        joinDate: '2023-02-14',
        status: 'Active',
        projectsAssigned: 2,
        hoursLogged: 280
      },
      {
        id: '6',
        name: 'Robert Martinez',
        email: 'robert.martinez@company.com',
        role: 'Admin',
        avatar: 'https://i.pravatar.cc/150?img=6',
        department: 'Administration',
        joinDate: '2019-11-01',
        status: 'Active',
        projectsAssigned: 0,
        hoursLogged: 160
      }
    ];
  }

  private generateMockTimeLogs(): TimeLog[] {
    return [
      {
        id: '1',
        userId: '1',
        userName: 'Sarah Johnson',
        projectId: '1',
        projectName: 'Helios web development',
        date: '2024-02-01',
        hours: 8,
        description: 'Frontend component development',
        taskType: 'Development',
        billable: true
      },
      {
        id: '2',
        userId: '2',
        userName: 'Michael Chen',
        projectId: '2',
        projectName: 'Danscale AI app',
        date: '2024-02-01',
        hours: 6,
        description: 'AI model training and optimization',
        taskType: 'Development',
        billable: true
      },
      {
        id: '3',
        userId: '4',
        userName: 'David Kim',
        projectId: '3',
        projectName: 'Media channel branding',
        date: '2024-02-01',
        hours: 5,
        description: 'Logo design iterations',
        taskType: 'Design',
        billable: true
      }
    ];
  }

  private generateMockResources(): Resource[] {
    return [
      {
        id: '1',
        name: 'Sarah Johnson',
        type: 'Human',
        availability: 75,
        currentProjects: ['1', '6'],
        skillSet: ['React', 'Node.js', 'TypeScript'],
        costPerHour: 85,
        utilizationRate: 80
      },
      {
        id: '2',
        name: 'AWS Cloud Services',
        type: 'Software',
        availability: 100,
        currentProjects: ['1', '5', '6'],
        costPerHour: 150,
        utilizationRate: 60
      },
      {
        id: '3',
        name: 'Design Workstation Pro',
        type: 'Equipment',
        availability: 100,
        currentProjects: ['3'],
        costPerHour: 25,
        utilizationRate: 40
      }
    ];
  }

  private generateMockTemplates(): ProjectTemplate[] {
    return [
      {
        id: '1',
        name: 'Web Development Standard',
        description: 'Standard template for web development projects',
        category: 'Web Development',
        phases: [
          {
            id: 'p1',
            name: 'Planning & Discovery',
            description: 'Initial planning and requirement gathering',
            duration: 14,
            tasks: [
              {
                id: 't1',
                name: 'Requirements Gathering',
                description: 'Collect and document project requirements',
                estimatedHours: 40,
                requiredSkills: ['Business Analysis'],
                priority: 'High'
              }
            ]
          }
        ],
        estimatedDuration: 90,
        defaultResources: ['Developer', 'Designer', 'QA Tester'],
        createdDate: '2023-06-15',
        usageCount: 12
      },
      {
        id: '2',
        name: 'Mobile App Development',
        description: 'Template for native mobile app projects',
        category: 'Mobile Development',
        phases: [],
        estimatedDuration: 120,
        defaultResources: ['Mobile Developer', 'UI/UX Designer', 'QA Tester'],
        createdDate: '2023-08-20',
        usageCount: 8
      }
    ];
  }
}