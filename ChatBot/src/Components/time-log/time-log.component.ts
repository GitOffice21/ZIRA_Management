import { Component, OnInit, OnDestroy, NgModule } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TimeLogService } from '../../services/time-log.service';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-time-log',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule, FormsModule],
  templateUrl: './time-log.component.html',
  styleUrls: ['./time-log.component.scss']
})
export class TimeLogComponent implements OnInit, OnDestroy {
  timeLogForm!: FormGroup;
  timeLogs: any[] = [];
  filteredLogs: any[] = [];
  isLoading = false;
  isSaving = false;
  errorMessage = '';
  successMessage = '';
  showAddModal = false;
  editingId: string | null = null;

  summary = {
    totalHours: 0,
    billableHours: 0,
    nonBillableHours: 0,
    totalLogs: 0
  };

  taskTypes = ['Development', 'Testing', 'Design', 'Documentation', 'Meeting', 'Other'];
  
  // Filter properties
  selectedWeek: any = 'all';
  selectedProject: any = 'all';
  selectedUser: any = 'all';
  
  // Projects and users for dropdowns
  projects: any[] = [];
  users: any[] = [];
  
  // Week options
  weekOptions = [
    { label: 'This Week', value: 'this-week' },
    { label: 'Last Week', value: 'last-week' },
    { label: 'This Month', value: 'this-month' },
    { label: 'Last Month', value: 'last-month' },
    { label: 'All Time', value: 'all' }
  ];

  private destroy$ = new Subject<void>();

  constructor(
    private timeLogService: TimeLogService,
    private apiService: ApiService, 
    private formBuilder: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.subscribeToTimeLogUpdates();
    this.subscribeToSummaryUpdates();
    this.loadTimeLogs();
    this.loadProjectsAndUsers();
  }

  initializeForm(): void {
    this.timeLogForm = this.formBuilder.group({
      taskType: ['', Validators.required],
      description: ['', Validators.required],
      hoursSpent: ['', [Validators.required, Validators.min(0.25)]],
      isBillable: [false],
      date: [new Date().toISOString().split('T')[0], Validators.required],
      projectId: ['']
    });
  }

  /**
   * Subscribe to real-time time log updates from the service
   */
  subscribeToTimeLogUpdates(): void {
    this.timeLogService.timeLogs$.pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (logs) => {
        this.timeLogs = logs;
        this.applyFilters();
      },
      error: (error) => {
        console.error('Error in timeLogs$ subscription:', error);
      }
    });
  }

  /**
   * Subscribe to real-time summary updates from the service
   */
  subscribeToSummaryUpdates(): void {
    this.timeLogService.summary$.pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (summary) => {
        this.summary = summary;
      },
      error: (error) => {
        console.error('Error in summary$ subscription:', error);
      }
    });
  }

  loadProjectsAndUsers(): void {
    // Load projects
    this.apiService.getAllProjects().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response:any) => {
        this.projects = response.data || [];
      },
      error: (error:any) => {
        console.error('Error loading projects:', error);
        this.projects = [];
      }
    });

    // Load users
    this.apiService.getAllUsers().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response:any) => {
        this.users = response.data || [];
      },
      error: (error:any) => {
        console.error('Error loading users:', error);
        this.users = [];
      }
    });
  }

  loadTimeLogs(): void {
    this.isLoading = true;
    this.errorMessage = '';
    
    // Build filters based on current selections
    const filters = this.buildFilters();
    
    this.timeLogService.getUserTimeLogs(filters).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: () => {
        // Data is automatically updated via the service's BehaviorSubject
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load time logs';
        this.isLoading = false;
        console.error('Error loading time logs:', error);
      }
    });
  }

  /**
   * Build filter object for API calls
   */
  buildFilters(): any {
    const filters: any = {};
    
    if (this.selectedProject !== 'all' && this.selectedProject) {
      filters.projectId = this.selectedProject;
    }
    
    if (this.selectedUser !== 'all' && this.selectedUser) {
      filters.userId = this.selectedUser;
    }
    
    // Add date range filters based on selected week
    if (this.selectedWeek !== 'all') {
      const dateRange = this.getDateRangeForFilter(this.selectedWeek);
      if (dateRange) {
        filters.startDate = dateRange.startDate;
        filters.endDate = dateRange.endDate;
      }
    }
    
    return filters;
  }

  /**
   * Get date range for API filtering
   */
  getDateRangeForFilter(period: string): { startDate: string; endDate: string } | null {
    const now = new Date();
    let startDate: Date;
    let endDate: Date = new Date();
    
    switch (period) {
      case 'this-week':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - now.getDay());
        break;
      case 'last-week':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - now.getDay() - 7);
        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 6);
        break;
      case 'this-month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'last-month':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        endDate = new Date(now.getFullYear(), now.getMonth(), 0);
        break;
      default:
        return null;
    }
    
    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0]
    };
  }

  applyFilters(): void {
    this.filteredLogs = this.timeLogs.filter(log => {
      const matchesProject = this.selectedProject === 'all' || !this.selectedProject || log.projectId === this.selectedProject;
      const matchesUser = this.selectedUser === 'all' || !this.selectedUser || log.userId === this.selectedUser;
      
      // Apply week filter
      let matchesWeek = true;
      if (this.selectedWeek !== 'all') {
        const logDate = new Date(log.date);
        const now = new Date();
        
        switch (this.selectedWeek) {
          case 'this-week':
            const startOfWeek = new Date(now);
            startOfWeek.setDate(now.getDate() - now.getDay());
            matchesWeek = logDate >= startOfWeek;
            break;
          case 'last-week':
            const startOfLastWeek = new Date(now);
            startOfLastWeek.setDate(now.getDate() - now.getDay() - 7);
            const endOfLastWeek = new Date(startOfLastWeek);
            endOfLastWeek.setDate(startOfLastWeek.getDate() + 6);
            matchesWeek = logDate >= startOfLastWeek && logDate <= endOfLastWeek;
            break;
          case 'this-month':
            matchesWeek = logDate.getMonth() === now.getMonth() && logDate.getFullYear() === now.getFullYear();
            break;
          case 'last-month':
            const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            matchesWeek = logDate.getMonth() === lastMonth.getMonth() && logDate.getFullYear() === lastMonth.getFullYear();
            break;
        }
      }
      
      return matchesProject && matchesUser && matchesWeek;
    });

    // Update summary based on filtered logs
    this.updateFilteredSummary();
  }

  /**
   * Update summary calculations based on filtered logs
   */
  updateFilteredSummary(): void {
    const totalHours = this.filteredLogs.reduce((sum, log) => sum + (log.hoursSpent || 0), 0);
    const billableHours = this.filteredLogs
      .filter(log => log.isBillable)
      .reduce((sum, log) => sum + (log.hoursSpent || 0), 0);
    
    this.summary = {
      totalHours,
      billableHours,
      nonBillableHours: totalHours - billableHours,
      totalLogs: this.filteredLogs.length
    };
  }

  openAddModal(): void {
    this.showAddModal = true;
    this.editingId = null;
    this.errorMessage = '';
    this.successMessage = '';
    this.timeLogForm.reset({
      date: new Date().toISOString().split('T')[0],
      isBillable: false,
      taskType: '',
      description: '',
      hoursSpent: '',
      projectId: ''
    });
  }

  closeAddModal(): void {
    this.showAddModal = false;
    this.editingId = null;
    this.errorMessage = '';
    this.successMessage = '';
    this.timeLogForm.reset();
  }

  saveTimeLog(): void {
    // Mark all fields as touched to show validation errors
    Object.keys(this.timeLogForm.controls).forEach(key => {
      this.timeLogForm.get(key)?.markAsTouched();
    });

    if (this.timeLogForm.invalid) {
      this.errorMessage = 'Please fill in all required fields correctly';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formData = this.timeLogForm.value;

    if (this.editingId) {
      // Update existing time log
      this.timeLogService.updateTimeLog(this.editingId, formData).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: () => {
          this.isSaving = false;
          this.successMessage = 'Time log updated successfully';
          setTimeout(() => {
            this.closeAddModal();
            // Data is automatically updated via service's BehaviorSubject
          }, 1500);
        },
        error: (error:any) => {
          this.isSaving = false;
          this.errorMessage = error.error?.message || 'Failed to update time log';
        }
      });
    } else {
      // Create new time log
      this.timeLogService.createTimeLog(formData).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: () => {
          this.isSaving = false;
          this.successMessage = 'Time log created successfully';
          setTimeout(() => {
            this.closeAddModal();
            // Data is automatically updated via service's BehaviorSubject
          }, 1500);
        },
        error: (error:any) => {
          this.isSaving = false;
          this.errorMessage = error.error?.message || 'Failed to create time log';
        }
      });
    }
  }

  editTimeLog(log: any): void {
    this.editingId = log._id;
    this.showAddModal = true;
    this.errorMessage = '';
    this.successMessage = '';
    
    this.timeLogForm.patchValue({
      taskType: log.taskType,
      description: log.description,
      hoursSpent: log.hoursSpent,
      isBillable: log.isBillable,
      date: new Date(log.date).toISOString().split('T')[0],
      projectId: log.projectId || ''
    });
  }

  deleteTimeLog(id: string): void {
    if (confirm('Are you sure you want to delete this time log?')) {
      this.timeLogService.deleteTimeLog(id).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: () => {
          // Data is automatically updated via service's BehaviorSubject
          // Optionally show a success message (brief notification)
        },
        error: (error:any) => {
          this.errorMessage = error.error?.message || 'Failed to delete time log';
          setTimeout(() => this.errorMessage = '', 3000);
        }
      });
    }
  }

  getTotalHours(): string {
    return this.summary.totalHours.toFixed(2);
  }

  getBillableHours(): string {
    return this.summary.billableHours.toFixed(2);
  }

  getNonBillableHours(): string {
    return this.summary.nonBillableHours.toFixed(2);
  }

  getTotalLogs(): number {
    return this.summary.totalLogs;
  }

  getProjectCount(): number {
    const uniqueProjects = new Set(this.timeLogs.map(log => log.projectId).filter(id => id));
    return uniqueProjects.size;
  }

  formatDate(date: any): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getUserInitials(name: string): string {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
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

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}