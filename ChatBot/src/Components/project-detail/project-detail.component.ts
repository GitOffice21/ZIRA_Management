import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './project-detail.component.html',
  styleUrls: ['./project-detail.component.scss']
})
export class ProjectDetailComponent implements OnInit {
  projectId: string | null = null;
  project: any = null;
  isLoading = true;
  activeTab = 'overview';
  successMessage = '';
  errorMessage = '';

  tasks: any[] = [];
  teamMembers: any[] = [];
  milestones: any[] = [];
  documents: any[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('id');
    this.loadProjectDetails();
  }

  loadProjectDetails(): void {
    // Mock project data
    this.project = {
      id: this.projectId,
      name: 'Angular AI Platform',
      description: 'AI-powered project management system with Angular and Node.js',
      clientName: 'Tech Corp',
      startDate: '2024-01-01',
      endDate: '2024-06-30',
      budget: 50000,
      spent: 35000,
      status: 'active',
      progress: 65,
      priority: 'high'
    };

    this.tasks = [
      { id: '1', name: 'Setup project structure', status: 'completed', assignee: 'John Doe' },
      { id: '2', name: 'Design database schema', status: 'completed', assignee: 'Jane Smith' },
      { id: '3', name: 'Build API endpoints', status: 'in-progress', assignee: 'Bob Johnson' },
      { id: '4', name: 'Frontend components', status: 'in-progress', assignee: 'Alice Brown' },
      { id: '5', name: 'Testing & QA', status: 'pending', assignee: 'Charlie Davis' }
    ];

    this.teamMembers = [
      { id: '1', name: 'John Doe', role: 'Project Lead', avatar: '👤' },
      { id: '2', name: 'Jane Smith', role: 'Backend Developer', avatar: '👤' },
      { id: '3', name: 'Bob Johnson', role: 'Frontend Developer', avatar: '👤' },
      { id: '4', name: 'Alice Brown', role: 'Designer', avatar: '👤' }
    ];

    this.milestones = [
      { id: '1', name: 'Project Setup', date: '2024-01-15', status: 'completed' },
      { id: '2', name: 'API Development', date: '2024-03-15', status: 'completed' },
      { id: '3', name: 'Frontend Development', date: '2024-05-15', status: 'in-progress' },
      { id: '4', name: 'Testing & Deployment', date: '2024-06-30', status: 'pending' }
    ];

    this.isLoading = false;
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'active': 'status-active',
      'on-hold': 'status-hold',
      'completed': 'status-completed',
      'cancelled': 'status-cancelled',
      'pending': 'status-pending'
    };
    return classes[status] || 'status-default';
  }

  getTaskStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      'completed': '#10b981',
      'in-progress': '#3b82f6',
      'pending': '#f59e0b',
      'blocked': '#ef4444'
    };
    return colors[status] || '#6b7280';
  }

  getMilestoneStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'completed': 'milestone-completed',
      'in-progress': 'milestone-progress',
      'pending': 'milestone-pending'
    };
    return classes[status] || '';
  }

  goBack(): void {
    this.router.navigate(['/projects']);
  }

  updateProjectStatus(newStatus: string): void {
    this.project.status = newStatus;
    this.successMessage = `Project status updated to ${newStatus}`;
    setTimeout(() => this.successMessage = '', 3000);
  }

  addTeamMember(): void {
    alert('Add team member functionality');
  }

  removeTeamMember(memberId: string): void {
    if (confirm('Remove this team member?')) {
      this.teamMembers = this.teamMembers.filter(m => m.id !== memberId);
      this.successMessage = 'Team member removed';
      setTimeout(() => this.successMessage = '', 3000);
    }
  }

  updateTask(taskId: string, newStatus: string): void {
    const task = this.tasks.find(t => t.id === taskId);
    if (task) {
      task.status = newStatus;
      this.successMessage = 'Task updated';
      setTimeout(() => this.successMessage = '', 3000);
    }
  }

  addMilestone(): void {
    alert('Add milestone functionality');
  }

  generateReport(): void {
    this.successMessage = 'Report generated and sent to your email';
    setTimeout(() => this.successMessage = '', 3000);
  }
}
