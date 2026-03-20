import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit, OnDestroy {
  users: any[] = [];
  filteredUsers: any[] = [];
  showAddModal = false;
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  editingId: string | null = null;

  // ⚠️ These MUST match your Mongoose schema enum values exactly
  roles = ['admin', 'manager', 'developer', 'designer', 'tester'];
  statuses = ['active', 'inactive', 'leave'];

  // Filter properties
  searchQuery = '';
  selectedRole = '';
  selectedStatus = '';

  // Form model — `name` is a single field matching the Mongoose schema
  newUser = {
    name: '',
    email: '',
    role: 'developer',   // must be a valid enum value from roles[]
    department: '',
    status: 'active'
  };

  private destroy$ = new Subject<void>();

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  // ─── Load ──────────────────────────────────────────────────────────────────

  loadUsers(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.apiService.getAllUsers().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: any) => {
        // Handle both { data: [...] } and plain array responses
        this.users = Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : [];
        this.applyFilters();
        this.isLoading = false;
      },
      error: (error: any) => {
        this.errorMessage = this.extractError(error, 'Failed to load users.');
        this.isLoading = false;
        console.error('Error loading users:', error);
      }
    });
  }

  // ─── Filters ───────────────────────────────────────────────────────────────

  applyFilters(): void {
    const query = this.searchQuery.toLowerCase().trim();

    this.filteredUsers = this.users.filter(user => {
      const name  = (user.name  || '').toLowerCase();
      const email = (user.email || '').toLowerCase();

      const matchesSearch = !query || name.includes(query) || email.includes(query);
      const matchesRole   = !this.selectedRole   || this.selectedRole   === 'all' || user.role   === this.selectedRole;
      const matchesStatus = !this.selectedStatus || this.selectedStatus === 'all' || user.status === this.selectedStatus;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }

  // ─── Modal Open ────────────────────────────────────────────────────────────

  openAddModal(): void {
    this.editingId = null;
    this.resetForm();
    this.errorMessage = '';
    this.successMessage = '';
    this.showAddModal = true;
  }

  editUser(user: any): void {
    this.editingId = user._id || user.id || null;
    this.newUser = {
      name:       user.name       || '',
      email:      user.email      || '',
      role:       user.role       || 'developer',
      department: user.department || '',
      status:     user.status     || 'active'
    };
    this.errorMessage = '';
    this.successMessage = '';
    this.showAddModal = true;
  }

  // ─── Modal Close ───────────────────────────────────────────────────────────

  closeModal(): void {
    this.showAddModal = false;
    this.editingId = null;
    this.errorMessage = '';
    this.successMessage = '';
    this.resetForm();
  }

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.closeModal();
    }
  }

  resetForm(): void {
    this.newUser = {
      name:       '',
      email:      '',
      role:       'developer',
      department: '',
      status:     'active'
    };
  }

  // ─── Save (Create / Update) ────────────────────────────────────────────────

  saveUser(): void {
    // Client-side validation
    if (!this.newUser.name?.trim()) {
      this.errorMessage = 'Full name is required.';
      return;
    }
    if (!this.newUser.email?.trim()) {
      this.errorMessage = 'Email address is required.';
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.newUser.email.trim())) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }
    if (!this.newUser.role || !this.roles.includes(this.newUser.role)) {
      this.errorMessage = 'Please select a valid role.';
      return;
    }

    // Payload — only send what your backend schema expects
    const payload: any = {
      name:       this.newUser.name.trim(),
      email:      this.newUser.email.trim(),
      role:       this.newUser.role,
      department: this.newUser.department?.trim() || '',
      status:     this.newUser.status
    };

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.editingId) {
      // ── UPDATE ──
      this.apiService.updateUser(this.editingId, payload).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: () => {
          this.isLoading = false;
          this.successMessage = 'User updated successfully!';
          this.loadUsers();
          setTimeout(() => this.closeModal(), 1500);
        },
        error: (error: any) => {
          this.isLoading = false;
          this.errorMessage = this.extractError(error, 'Failed to update user.');
          console.error('Error updating user:', error);
        }
      });
    } else {
      // ── CREATE ──
      this.apiService.createUser(payload).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: () => {
          this.isLoading = false;
          this.successMessage = 'User created successfully!';
          this.loadUsers();
          setTimeout(() => this.closeModal(), 1500);
        },
        error: (error: any) => {
          this.isLoading = false;
          this.errorMessage = this.extractError(error, 'Failed to create user.');
          console.error('Error creating user:', error);
        }
      });
    }
  }

  // ─── Delete ────────────────────────────────────────────────────────────────

  deleteUser(id: string): void {
    if (!id) {
      this.errorMessage = 'Cannot delete: user ID is missing.';
      return;
    }
    if (!confirm('Are you sure you want to delete this user? This cannot be undone.')) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.apiService.deleteUser(id).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = 'User deleted successfully.';
        this.loadUsers();
        setTimeout(() => { this.successMessage = ''; }, 3000);
      },
      error: (error: any) => {
        this.isLoading = false;
        this.errorMessage = this.extractError(error, 'Failed to delete user.');
        console.error('Error deleting user:', error);
      }
    });
  }

  // ─── Helpers ───────────────────────────────────────────────────────────────

  /**
   * Safely extracts a human-readable error message from an HTTP error.
   * Handles: error.error.message, error.error.error, error.message, fallback.
   */
  private extractError(error: any, fallback: string): string {
    return error?.error?.message
      || error?.error?.error
      || error?.message
      || fallback;
  }

  getRoleBadgeClass(role: string): string {
    const map: Record<string, string> = {
      admin:     'badge-admin',
      manager:   'badge-manager',
      developer: 'badge-developer',
      designer:  'badge-designer',
      tester:    'badge-tester'
    };
    return map[role] || 'badge-admin';
  }

  getStatusBadgeClass(status: string): string {
    const map: Record<string, string> = {
      active:   'badge-active',
      inactive: 'badge-inactive',
      leave:    'badge-leave'
    };
    return map[status] || 'badge-inactive';
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}