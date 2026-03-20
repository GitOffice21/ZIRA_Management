import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-resource-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './resource-management.component.html',
  styleUrls: ['./resource-management.component.scss']
})
export class ResourceManagementComponent implements OnInit, OnDestroy {
  resources: any[] = [];
  filteredResources: any[] = [];
  isLoading = false;
  errorMessage = '';
  searchTerm = '';
  selectedType: string = 'all';
  selectedDepartment: string = '';
  selectedStatus: string = '';

  departments = ['Engineering', 'Design', 'QA', 'Management', 'HR'];
  resourceStatuses = ['available', 'busy', 'on-leave'];
  resourceTypes = ['all', 'Human', 'Equipment', 'Software'];

  private destroy$ = new Subject<void>();

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadResources();
  }

  loadResources(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.userService.getAllUsers().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        // response.data is the users array from the API
        const users: any[] = response?.data ?? response ?? [];

        this.resources = users.map((user: any) => this.mapUserToResource(user));
        this.applyFilters();
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load resources. Please try again.';
        this.isLoading = false;
        console.error('Error loading resources:', error);
      }
    });
  }

  /**
   * Maps a raw API user object to the shape expected by the template.
   * All fields the template binds to are guaranteed to exist after this.
   */
  private mapUserToResource(user: any): any {
    const firstName: string = user.firstName ?? '';
    const lastName: string  = user.lastName  ?? '';

    // Derive a display name from either a pre-existing name field or first+last
    const name: string = user.name?.trim()
      ? user.name
      : `${firstName} ${lastName}`.trim() || 'Unnamed Resource';

    // Default type to 'Human' for user records; override if the API provides it
    const type: string = user.type ?? 'Human';

    // Availability: prefer API value, otherwise derive from status
    const availability: number =
      user.availability ?? this.deriveAvailability(user.status ?? 'available');

    // Utilization: prefer API value, otherwise use a mapped field or default
    const utilizationRate: number =
      user.utilizationRate ?? user.utilization ?? 75;

    // currentProjects as an array (may come as a string, number, or array)
    let currentProjects: string[] = [];
    if (Array.isArray(user.currentProjects)) {
      currentProjects = user.currentProjects;
    } else if (user.currentProject) {
      currentProjects = [user.currentProject];
    }

    return {
      // Spread original user so no fields are lost
      ...user,
      // Normalized / derived fields
      name,
      type,
      status:        user.status        ?? 'available',
      department:    user.department     ?? '',
      availability,
      utilizationRate,
      hoursAvailable: user.hoursAvailable ?? 40,
      costPerHour:    user.costPerHour    ?? undefined,
      currentProjects,
      skillSet:       Array.isArray(user.skillSet) ? user.skillSet : [],
    };
  }

  /** Derive availability % from a status string when the API doesn't provide it */
  private deriveAvailability(status: string): number {
    switch (status) {
      case 'available': return 100;
      case 'busy':      return 20;
      case 'on-leave':  return 0;
      default:          return 80;
    }
  }

  applyFilters(): void {
    const term = this.searchTerm.toLowerCase();

    this.filteredResources = this.resources.filter(resource => {
      const matchesSearch =
        (resource.name?.toLowerCase()      ?? '').includes(term) ||
        (resource.firstName?.toLowerCase() ?? '').includes(term) ||
        (resource.lastName?.toLowerCase()  ?? '').includes(term);

      const matchesType =
        !this.selectedType ||
        this.selectedType === 'all' ||
        resource.type === this.selectedType;

      const matchesDepartment =
        !this.selectedDepartment ||
        resource.department === this.selectedDepartment;

      const matchesStatus =
        !this.selectedStatus ||
        resource.status === this.selectedStatus;

      return matchesSearch && matchesType && matchesDepartment && matchesStatus;
    });
  }

  getAvailabilityColor(availability: number): string {
    if (availability >= 80) return '#10b981'; // green
    if (availability >= 50) return '#f59e0b'; // amber
    return '#ef4444';                          // red
  }

  getUtilizationColor(utilization: number): string {
    if (utilization >= 85) return '#ef4444'; // red – overloaded
    if (utilization >= 70) return '#f59e0b'; // amber – high
    return '#10b981';                         // green – healthy
  }

  getStatusBadgeClass(status: string): string {
    const map: Record<string, string> = {
      'available': 'badge-success',
      'busy':      'badge-warning',
      'on-leave':  'badge-danger',
    };
    return map[status] ?? 'badge-default';
  }

  allocateResource(resource: any): void {
    const name = resource.name ?? `${resource.firstName} ${resource.lastName}`;
    alert(`Allocating "${name}" to a project…`);
  }

  viewResourceDetails(resource: any): void {
    const name = resource.name ?? `${resource.firstName} ${resource.lastName}`;
    alert(`Viewing details for "${name}"`);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}