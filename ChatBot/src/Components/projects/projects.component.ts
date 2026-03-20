import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule, NgIf } from '@angular/common';

interface User {
  _id?: string;
  id?: string;
  name: string;
  email?: string;
  avatar?: string;
  role?: string;
  department?: string;
}

interface Project {
  _id?: string;
  id?: string;
  name: string;
  description: string;
  clientName: string;
  category: string;
  status: string;
  priority: string;
  progress: number;
  budget: number;
  estimatedTime: number;
  startDate: string;
  dueDate: string;
  assignedTo: User[];
  tags?: string[];
}

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, FormsModule,NgIf],
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss']
})
export class ProjectsComponent implements OnInit {
  projects: Project[] = [];
  filteredProjects: Project[] = [];
  availableUsers: User[] = [];
  
  showProjectForm = false;
  isEditMode = false;
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  
  viewMode: 'grid' | 'list' = 'grid';
  searchQuery = '';
  selectedStatus = 'all';
  selectedPriority = 'all';
  selectedCategory = 'all';
  sortBy = 'dueDate';
  
  statusOptions = ['all', 'active', 'on-hold', 'completed', 'cancelled'];
  priorityOptions = ['all', 'low', 'medium', 'high', 'critical'];
  categoryOptions = ['all', 'Web Development', 'Mobile App', 'Data Science', 'DevOps', 'Custom'];
  
  newProject: Project = {
    name: '',
    description: '',
    clientName: '',
    category: '',
    status: 'active',
    priority: 'medium',
    progress: 0,
    budget: 0,
    estimatedTime: 0,
    startDate: '',
    dueDate: '',
    assignedTo: [],
    tags: []
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.fetchProjects();
    this.fetchAvailableUsers();
  }

  fetchProjects(): void {
    this.http.get<any>('http://localhost:3000/api/projects')
      .subscribe({
        next: (response) => {
          this.projects = response.data || response || [];
          this.applyFilters();
        },
        error: (err) => {
          console.error('Error fetching projects:', err);
          this.errorMessage = 'Failed to load projects';
        }
      });
  }

  fetchAvailableUsers(): void {
    this.http.get<any>('http://localhost:3000/api/users')
      .subscribe({
        next: (response) => {
          this.availableUsers = response.data || response || [];
        },
        error: (err) => {
          console.error('Error fetching users:', err);
        }
      });
  }

  applyFilters(): void {
    let filtered = [...this.projects];

    // Search filter
    if (this.searchQuery && this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(p =>
        (p.name?.toLowerCase() || '').includes(query) ||
        (p.description?.toLowerCase() || '').includes(query) ||
        (p.category?.toLowerCase() || '').includes(query) ||
        (p.clientName?.toLowerCase() || '').includes(query)
      );
    }

    // Status filter
    if (this.selectedStatus !== 'all') {
      filtered = filtered.filter(p => p.status === this.selectedStatus);
    }

    // Priority filter
    if (this.selectedPriority !== 'all') {
      filtered = filtered.filter(p => p.priority === this.selectedPriority);
    }

    // Category filter
    if (this.selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.category === this.selectedCategory);
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (this.sortBy) {
        case 'dueDate':
          return new Date(a.dueDate || '').getTime() - new Date(b.dueDate || '').getTime();
        case 'startDate':
          return new Date(a.startDate || '').getTime() - new Date(b.startDate || '').getTime();
        case 'name':
          return (a.name || '').localeCompare(b.name || '');
        case 'progress':
          return (b.progress || 0) - (a.progress || 0);
        case 'priority':
          return this.getPriorityValue(b.priority) - this.getPriorityValue(a.priority);
        case 'budget':
          return (b.budget || 0) - (a.budget || 0);
        default:
          return 0;
      }
    });

    this.filteredProjects = filtered;
  }

  onSearch(): void {
    this.applyFilters();
  }

  onStatusChange(): void {
    this.applyFilters();
  }

  onPriorityChange(): void {
    this.applyFilters();
  }

  onCategoryChange(): void {
    this.applyFilters();
  }

  onSortChange(): void {
    this.applyFilters();
  }

  toggleViewMode(): void {
    this.viewMode = this.viewMode === 'grid' ? 'list' : 'grid';
  }

  openNewProjectForm(): void {
    this.isEditMode = false;
    this.resetProjectForm();
    this.showProjectForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  openEditProjectForm(projectId: string | undefined): void {
    if (!projectId) {
      console.error('Project ID is undefined');
      return;
    }
    
    const project = this.projects.find(p => p._id === projectId || p.id === projectId);
    if (project) {
      this.isEditMode = true;
      this.newProject = { 
        ...project,
        assignedTo: project.assignedTo || []
      };
      this.showProjectForm = true;
      this.errorMessage = '';
      this.successMessage = '';
    }
  }

  closeProjectForm(): void {
    this.showProjectForm = false;
    this.resetProjectForm();
  }

  resetProjectForm(): void {
    this.newProject = {
      name: '',
      description: '',
      clientName: '',
      category: '',
      status: 'active',
      priority: 'medium',
      progress: 0,
      budget: 0,
      estimatedTime: 0,
      startDate: '',
      dueDate: '',
      assignedTo: [],
      tags: []
    };
  }

  submitProject(): void {
    // Validation
    if (!this.newProject.name?.trim()) {
      this.errorMessage = 'Project name is required';
      return;
    }

    if (!this.newProject.clientName?.trim()) {
      this.errorMessage = 'Client name is required';
      return;
    }

    if (!this.newProject.startDate) {
      this.errorMessage = 'Start date is required';
      return;
    }

    if (!this.newProject.dueDate) {
      this.errorMessage = 'Due date is required';
      return;
    }

    if (new Date(this.newProject.startDate) > new Date(this.newProject.dueDate)) {
      this.errorMessage = 'Start date must be before due date';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const projectData = {
      name: this.newProject.name.trim(),
      description: this.newProject.description?.trim() || '',
      clientName: this.newProject.clientName.trim(),
      category: this.newProject.category || 'Custom',
      status: this.newProject.status || 'active',
      priority: this.newProject.priority || 'medium',
      progress: this.newProject.progress || 0,
      budget: this.newProject.budget || 0,
      estimatedTime: this.newProject.estimatedTime || 0,
      startDate: this.newProject.startDate,
      dueDate: this.newProject.dueDate,
      assignedTo: this.newProject.assignedTo || [],
      tags: this.newProject.tags || []
    };

    if (this.isEditMode && this.newProject._id) {
      // Update project
      this.http.put<any>(`http://localhost:3000/api/projects/${this.newProject._id}`, projectData)
        .subscribe({
          next: (response) => {
            this.successMessage = 'Project updated successfully!';
            this.isLoading = false;
            setTimeout(() => {
              this.closeProjectForm();
              this.fetchProjects();
            }, 1500);
          },
          error: (err) => {
            this.isLoading = false;
            this.errorMessage = err.error?.message || 'Failed to update project';
            console.error('Error updating project:', err);
          }
        });
    } else {
      // Create new project
      this.http.post<any>('http://localhost:3000/api/projects', projectData)
        .subscribe({
          next: (response) => {
            this.successMessage = 'Project created successfully!';
            this.isLoading = false;
            setTimeout(() => {
              this.closeProjectForm();
              this.fetchProjects();
            }, 1500);
          },
          error: (err) => {
            this.isLoading = false;
            this.errorMessage = err.error?.message || 'Failed to create project';
            console.error('Error creating project:', err);
          }
        });
    }
  }

  deleteProject(projectId: string | undefined): void {
    if (!projectId) {
      console.error('Project ID is undefined');
      return;
    }

    if (confirm('Are you sure you want to delete this project?')) {
      this.http.delete<any>(`http://localhost:3000/api/projects/${projectId}`)
        .subscribe({
          next: () => {
            this.successMessage = 'Project deleted successfully!';
            this.fetchProjects();
          },
          error: (err) => {
            this.errorMessage = 'Failed to delete project';
            console.error('Error deleting project:', err);
          }
        });
    }
  }

  viewProject(projectId: string | undefined): void {
    if (!projectId) {
      console.error('Project ID is undefined');
      return;
    }
    // Navigate to project detail view
    console.log('View project:', projectId);
    // Add router navigation here if needed
    // this.router.navigate(['/projects', projectId]);
  }

  toggleUserAssignment(userId: string | undefined): void {
    if (!userId) return;
    
    const index = this.newProject.assignedTo.findIndex(u => 
      (u._id && u._id === userId) || (u.id && u.id === userId)
    );
    
    if (index > -1) {
      this.newProject.assignedTo.splice(index, 1);
    } else {
      const user = this.availableUsers.find(u => 
        (u._id && u._id === userId) || (u.id && u.id === userId)
      );
      if (user) {
        this.newProject.assignedTo.push(user);
      }
    }
  }

  isUserAssigned(userId: string | undefined): boolean {
    if (!userId) return false;
    
    return this.newProject.assignedTo.some(u => 
      (u._id && u._id === userId) || (u.id && u.id === userId)
    );
  }

  formatDate(date: string | undefined): string {
    if (!date) return '';
    try {
      return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return '';
    }
  }

  isOverdue(dueDate: string | undefined, status: string | undefined): boolean {
    if (!dueDate || !status) return false;
    if (status === 'completed' || status === 'cancelled') return false;
    return new Date(dueDate) < new Date();
  }

  getStatusClass(status: string | undefined): string {
    if (!status) return 'status-unknown';
    return `status-${status.toLowerCase().replace(' ', '-')}`;
  }

  getPriorityClass(priority: string | undefined): string {
    if (!priority) return 'priority-unknown';
    return `priority-${priority.toLowerCase()}`;
  }

  getProgressColor(progress: number | undefined): string {
    const value = progress || 0;
    if (value < 33) return '#f94144';
    if (value < 66) return '#f8961e';
    return '#4cc9f0';
  }

  getAvatarUrl(userId: string | undefined): string {
    if (!userId) return '';
    // Use a deterministic number based on userId
    const hash = Array.from(userId).reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const avatarNumber = (hash % 70) + 1; // Pravatar has images 1-70
    return `?img=${avatarNumber}`;
  }

  handleAvatarError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = '';
  }

  getTagsString(): string {
    return this.newProject.tags?.join(', ') || '';
  }

  updateTags(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.newProject.tags = input.value.split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);
  }

  private getPriorityValue(priority: string | undefined): number {
    const values: { [key: string]: number } = {
      'critical': 4,
      'high': 3,
      'medium': 2,
      'low': 1
    };
    return values[priority?.toLowerCase() || ''] || 0;
  }
}