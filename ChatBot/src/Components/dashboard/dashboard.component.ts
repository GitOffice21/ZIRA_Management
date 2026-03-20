import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { TimeLogService } from '../../services/time-log.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

/**
 * Dashboard Component
 * 
 * This component displays the main dashboard with:
 * - Overview statistics (total hours, projects, tasks, team members)
 * - Project summary table with filtering
 * - Overall progress chart
 * 
 * API INTEGRATION GUIDE:
 * ======================
 * 
 * 1. TIME LOGS DATA (Already Connected):
 *    - Currently fetches from: timeLogService.getUserTimeLogs()
 *    - Updates: stats cards (total hours, billable hours, tasks)
 *    - No changes needed - this is working
 * 
 * 2. PROJECTS DATA (Needs Integration):
 *    - Create a ProjectService with getProjects() method
 *    - Expected API response format:
 *      {
 *        data: [
 *          {
 *            id: number,
 *            name: string,
 *            dueDate: string | Date,
 *            status: 'ongoing' | 'completed' | 'at-risk' | 'delayed' | 'pending',
 *            category: string (e.g., 'Development', 'Design', 'Marketing', etc.)
 *          }
 *        ]
 *      }
 *    - Uncomment the TODO section in loadDashboardData()
 *    - The filtering by category and status will work automatically
 * 
 * 3. PROGRESS DATA (Needs Integration):
 *    - Create an endpoint that returns quarterly progress data
 *    - Expected API response format:
 *      {
 *        data: [
 *          {
 *            quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4',
 *            status: 'Completed' | 'On going' | 'At risk' | 'Delayed',
 *            completionPercentage: number (0-100),
 *            taskCount: number
 *          }
 *        ]
 *      }
 *    - Uncomment the TODO section in loadDashboardData()
 * 
 * 4. TEAM MEMBERS COUNT (Needs Integration):
 *    - Create a UserService or TeamService with getTeamMembers() method
 *    - Update statCards[3].value in updateStats() method
 * 
 * FILTER FUNCTIONALITY:
 * ====================
 * - Project filters: Work automatically once API data is loaded
 * - Categories: Customize projectCategories array to match your API categories
 * - Statuses: Matches the Project interface status type
 * - Progress filter: Currently shows all data, can be customized
 * 
 * All existing time log functionality remains unchanged!
 */

interface Project {
  id: number;
  name: string;
  dueDate: string;
  status: 'completed' | 'ongoing' | 'at-risk' | 'delayed' | 'pending';
  category: string;
}

interface ProgressData {
  label: string;
  description: string;
  percentage: number;
  value: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  currentUser: any;
  timeLogs: any[] = [];
  recentLogs: any[] = [];
  summary: any = {
    totalHours: 0,
    billableHours: 0,
    nonBillableHours: 0,
    totalLogs: 0
  };

  stats = [
    { label: 'Total Hours', value: 0, icon: '⏱️', color: '#3b82f6' },
    { label: 'Billable Hours', value: 0, icon: '💰', color: '#10b981' },
    { label: 'Tasks Completed', value: 0, icon: '✓', color: '#8b5cf6' },
    { label: 'Active Projects', value: 0, icon: '📁', color: '#f59e0b' }
  ];

  isLoading = true;
  errorMessage = '';
  successMessage = '';
  sidebarCollapsed = false;
  
  // Menu items for sidebar
  menuItems = [
    { label: 'Dashboard', route: '/dashboard', icon: 'home', active: true },
    { label: 'Projects', route: '/projects', icon: 'folder', active: false },
    { label: 'Time Logs', route: '/time-logs', icon: 'clock', active: false },
    { label: 'Resources', route: '/resources', icon: 'tool', active: false },
    { label: 'Team', route: '/users', icon: 'users', active: false },
    { label: 'Settings', route: '/settings', icon: 'settings', active: false }
  ];

  // Stats cards - will be updated from API data
  statCards = [
    { label: 'Total Hours', value: 0, icon: 'trending-up', trendUp: true, trend: 12, subValue: 'h' },
    { label: 'Projects', value: 0, icon: 'folder', trendUp: true, trend: 5, subValue: '' },
    { label: 'Active Tasks', value: 0, icon: 'clock', trendUp: false, trend: 8, subValue: '' },
    { label: 'Team Members', value: 0, icon: 'users', trendUp: true, trend: 10, subValue: '' }
  ];

  // Project filters
  selectedProjectCategory: string = 'all';
  selectedProjectStatus: string = 'all';
  projectCategories = ['All', 'Development', 'Design', 'Marketing', 'Operations'];
  projectStatuses = ['All', 'Completed', 'Ongoing', 'At Risk', 'Delayed', 'Pending'];

  // Progress filters
  selectedProgressFilter: string = 'all';
  progressFilters = ['All', 'This Year', 'This Quarter', 'This Month'];

  // All projects data - will be populated from API
  allProjects: Project[] = [];

  // Filtered projects
  projects: Project[] = [];

  // Progress data - will be populated from API
  allProgressData: ProgressData[] = [
    { label: 'Q1', description: 'Completed', percentage: 85, value: 42 },
    { label: 'Q2', description: 'On going', percentage: 65, value: 32 },
    { label: 'Q3', description: 'At risk', percentage: 40, value: 20 },
    { label: 'Q4', description: 'Delayed', percentage: 20, value: 10 }
  ];

  progressData: ProgressData[] = [];

  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private timeLogService: TimeLogService,
    private router: Router
    // Add your ProjectService here when available
    // private projectService: ProjectService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
    this.filterProjects();
    this.filterProgress();
  }

  loadDashboardData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    // Get current user
    this.authService.currentUser$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(user => {
      this.currentUser = user;
    });

    // Get user's time logs
    this.timeLogService.getUserTimeLogs().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        this.timeLogs = response.data || [];
        this.recentLogs = this.timeLogs.slice(0, 5);
        this.summary = response.summary || {
          totalHours: 0,
          billableHours: 0,
          nonBillableHours: 0,
          totalLogs: 0
        };
        this.updateStats();
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load dashboard data';
        this.isLoading = false;
        console.error('Dashboard error:', error);
      }
    });

    // TODO: Fetch projects from API when service is available
    // Uncomment and modify this when you have a ProjectService
    /*
    this.projectService.getProjects().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        // Map your API response to the Project interface
        this.allProjects = response.data.map((project: any) => ({
          id: project.id,
          name: project.name,
          dueDate: this.formatDate(project.dueDate),
          status: project.status.toLowerCase().replace(' ', '-'), // 'ongoing', 'completed', etc.
          category: project.category || 'Development'
        }));
        this.filterProjects();
      },
      error: (error) => {
        console.error('Failed to load projects:', error);
      }
    });
    */

    // TODO: Fetch progress data from API when service is available
    // Uncomment and modify this when you have progress data endpoint
    /*
    this.projectService.getProgressData().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        // Map your API response to the ProgressData interface
        this.allProgressData = response.data.map((item: any) => ({
          label: item.quarter || item.label,
          description: item.status || item.description,
          percentage: item.completionPercentage || 0,
          value: item.taskCount || 0
        }));
        this.filterProgress();
      },
      error: (error) => {
        console.error('Failed to load progress data:', error);
      }
    });
    */
  }

  updateStats(): void {
    // Update stats from API time log data
    this.stats[0].value = Math.round(this.summary.totalHours * 10) / 10;
    this.stats[1].value = Math.round(this.summary.billableHours * 10) / 10;
    this.stats[2].value = this.summary.totalLogs;
    this.stats[3].value = this.getActiveProjectsCount();

    // Update stat cards with API data
    this.statCards[0].value = Math.round(this.summary.totalHours * 10) / 10;
    this.statCards[1].value = this.allProjects.length; // Will show 0 until projects are loaded from API
    this.statCards[2].value = this.allProjects.filter(p => 
      p.status === 'ongoing' || p.status === 'at-risk'
    ).length;
    // Note: Team members count should come from a team/users API endpoint
    // For now keeping it as placeholder - update when you have the endpoint
    this.statCards[3].value = 0; // TODO: Get from API
  }

  getActiveProjectsCount(): number {
    const uniqueProjects = new Set(this.timeLogs
      .filter(log => log.projectId)
      .map(log => log.projectId)
    );
    return uniqueProjects.size;
  }

  // Filter projects based on selected category and status
  filterProjects(): void {
    let filtered = [...this.allProjects];

    // Filter by category
    if (this.selectedProjectCategory !== 'all') {
      filtered = filtered.filter(p => 
        p.category.toLowerCase() === this.selectedProjectCategory.toLowerCase()
      );
    }

    // Filter by status
    if (this.selectedProjectStatus !== 'all') {
      filtered = filtered.filter(p => 
        p.status.toLowerCase().replace('-', ' ') === this.selectedProjectStatus.toLowerCase()
      );
    }

    this.projects = filtered;
  }

  // Handle project category filter change
  onProjectCategoryChange(): void {
    this.filterProjects();
  }

  // Handle project status filter change
  onProjectStatusChange(): void {
    this.filterProjects();
  }

  // Filter progress data
  filterProgress(): void {
    // For now, just show all data
    // You can implement different filtering logic based on the selected filter
    this.progressData = [...this.allProgressData];
    
    // Example: Filter by time period
    if (this.selectedProgressFilter === 'this quarter') {
      const currentQuarter = Math.floor((new Date().getMonth() / 3));
      this.progressData = [this.allProgressData[currentQuarter]];
    }
  }

  // Handle progress filter change
  onProgressFilterChange(): void {
    this.filterProgress();
  }

  getTaskTypeColor(taskType: string): string {
    const colors: { [key: string]: string } = {
      'Development': '#3b82f6',
      'Testing': '#10b981',
      'Design': '#f59e0b',
      'Documentation': '#8b5cf6',
      'Meeting': '#ec4899',
      'Other': '#6b7280'
    };
    return colors[taskType] || '#6b7280';
  }

  formatDate(date: any): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  formatTime(date: any): string {
    if (!date) return '';
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  navigateTo(route: string): void {
    // Update active menu item
    this.menuItems.forEach(item => {
      item.active = item.route === route;
    });
    // Navigate using Router
    this.router.navigate([route]);
  }

  onSearch(event: any): void {
    const searchTerm = event.target.value.toLowerCase();
    if (searchTerm === '') {
      this.filterProjects();
      return;
    }
    
    // Search in filtered projects
    this.projects = this.projects.filter(project =>
      project.name.toLowerCase().includes(searchTerm) ||
      project.category.toLowerCase().includes(searchTerm) ||
      project.status.toLowerCase().includes(searchTerm)
    );
  }

  getStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      'completed': 'status-completed',
      'ongoing': 'status-ongoing',
      'at-risk': 'status-at-risk',
      'delayed': 'status-delayed',
      'pending': 'status-pending'
    };
    return statusClasses[status] || 'status-default';
  }

  // Export projects to CSV
  exportProjects(): void {
    const csv = this.convertToCSV(this.projects);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'projects-export.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }

  private convertToCSV(data: Project[]): string {
    const headers = ['Name', 'Due Date', 'Status', 'Category'];
    const rows = data.map(p => [p.name, p.dueDate, p.status, p.category]);
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}