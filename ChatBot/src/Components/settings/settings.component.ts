import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';

// Angular Material Imports
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule, MatIcon } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatRippleModule } from '@angular/material/core';

// ─── Confirm Dialog ───────────────────────────────────────────────────────────
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [MatButtonModule, MatDialogModule, CommonModule, MatIcon],
  template: `
    <div class="confirm-dialog">
      <div class="dialog-icon" [ngClass]="data.type">
        <mat-icon>{{ data.icon }}</mat-icon>
      </div>
      <h2 mat-dialog-title>{{ data.title }}</h2>
      <mat-dialog-content>
        <p>{{ data.message }}</p>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-stroked-button mat-dialog-close>Cancel</button>
        <button mat-flat-button [color]="data.buttonColor || 'primary'"
                (click)="confirm()" [class.danger-btn]="data.type === 'danger'">
          {{ data.confirmLabel }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .confirm-dialog { padding: 8px; text-align: center; min-width: 320px; }
    .dialog-icon { display: flex; align-items: center; justify-content: center;
                   width: 64px; height: 64px; border-radius: 50%; margin: 0 auto 16px; }
    .dialog-icon.danger  { background: #fef2f2; color: #ef4444; }
    .dialog-icon.warning { background: #fffbeb; color: #f59e0b; }
    .dialog-icon mat-icon { font-size: 32px; width: 32px; height: 32px; }
    h2 { font-family: 'Sora', sans-serif; font-size: 1.2rem; color: #0f172a; margin-bottom: 8px; }
    p  { color: #64748b; font-size: 0.9rem; line-height: 1.6; margin: 0; }
    mat-dialog-actions { padding-top: 24px; gap: 8px; }
    .danger-btn { background: #ef4444 !important; }
  `]
})
export class ConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}
  confirm(): void { this.dialogRef.close(true); }
}

// ─── Settings Component ───────────────────────────────────────────────────────
@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatSnackBarModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatDividerModule,
    MatRippleModule,
  ],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
  animations: [
    trigger('fadeSlide', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(12px)' }),
        animate('320ms cubic-bezier(0.4,0,0.2,1)', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('listAnim', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateX(-8px)' }),
          stagger(50, animate('250ms ease', style({ opacity: 1, transform: 'translateX(0)' })))
        ], { optional: true })
      ])
    ])
  ]
})
export class SettingsComponent implements OnInit, OnDestroy {

  // ── State ──────────────────────────────────────────────────────────────────
  currentUser: any = null;
  activeTab = 'profile';
  isSaving = false;
  showCurrentPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;

  // ── Forms ──────────────────────────────────────────────────────────────────
  profileForm!: FormGroup;
  passwordForm!: FormGroup;

  // ── Settings Data ──────────────────────────────────────────────────────────
  notifications = {
    emailNotifications: true,
    pushNotifications: false,
    projectUpdates: true,
    weeklyReports: true,
    dailyReminders: false,
    securityAlerts: true,
  };

  appearance = {
    theme: 'light',
    density: 'Comfortable',
    sidebarCollapsed: false,
    animations: true,
  };

  general = {
    language: 'English',
    timezone: 'UTC',
    dateFormat: 'MM/DD/YYYY',
    currency: 'USD',
  };

  // ── Static Options ─────────────────────────────────────────────────────────
  tabs = [
    { id: 'profile',       label: 'Profile',        icon: 'manage_accounts'    },
    { id: 'password',      label: 'Security',       icon: 'lock_outline'       },
    { id: 'notifications', label: 'Notifications',  icon: 'notifications_none' },
    { id: 'appearance',    label: 'Appearance',     icon: 'palette'            },
    { id: 'general',       label: 'General',        icon: 'tune'               },
    { id: 'data',          label: 'Privacy & Data', icon: 'shield'             },
  ];

  departments = ['Engineering', 'Design', 'Product', 'Marketing', 'Sales', 'Operations', 'HR', 'Finance', 'Legal'];
  themes = [
    { value: 'light', label: 'Light',  icon: 'light_mode' },
    { value: 'dark',  label: 'Dark',   icon: 'dark_mode'  },
    { value: 'auto',  label: 'System', icon: 'contrast'   },
  ];
  densities   = ['Compact', 'Comfortable', 'Spacious'];
  languages   = ['English', 'Spanish', 'French', 'German', 'Chinese', 'Japanese', 'Arabic', 'Portuguese'];
  timezones   = ['UTC', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'Europe/London', 'Europe/Paris', 'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney'];
  dateFormats = ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD', 'MMM DD, YYYY'];
  currencies  = ['USD', 'EUR', 'GBP', 'JPY', 'INR', 'CAD', 'AUD'];
  strengthBarIndexes = [1, 2, 3, 4];

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private router: Router
  ) {}

  // ── Lifecycle ──────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.buildForms();
    this.loadUser();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── Form Builders ──────────────────────────────────────────────────────────
  buildForms(): void {
    this.profileForm = this.fb.group({
      firstName:  ['', [Validators.required, Validators.minLength(2)]],
      lastName:   ['', [Validators.required, Validators.minLength(2)]],
      email:      ['', [Validators.required, Validators.email]],
      department: ['', Validators.required],
      bio:        ['', Validators.maxLength(200)],
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword:     ['', [Validators.required, Validators.minLength(8), this.passwordStrengthValidator]],
      confirmPassword: ['', Validators.required],
    }, { validators: this.passwordMatchValidator });
  }

  // ── Validators ─────────────────────────────────────────────────────────────
  passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value || '';
    const strong =
      /[A-Z]/.test(val) &&
      /[a-z]/.test(val) &&
      /[0-9]/.test(val) &&
      /[^A-Za-z0-9]/.test(val);
    return strong ? null : { weakPassword: true };
  }

  passwordMatchValidator(group: FormGroup): ValidationErrors | null {
    const np = group.get('newPassword')?.value;
    const cp = group.get('confirmPassword')?.value;
    return np === cp ? null : { mismatch: true };
  }

  // ── Password Rule Getters (keep all regex OUT of templates) ───────────────
  /**
   * Angular template parser rejects regex literals like /[A-Z]/.
   * All rule checks are computed here as plain booleans and consumed
   * in the template via `pwRule.hasUpper`, `pwRule.hasNumber`, etc.
   */
  get pwRule(): { minLength: boolean; hasUpper: boolean; hasNumber: boolean; hasSpecial: boolean } {
    const val: string = this.passwordForm?.get('newPassword')?.value || '';
    return {
      minLength:  val.length >= 8,
      hasUpper:   /[A-Z]/.test(val),
      hasNumber:  /[0-9]/.test(val),
      hasSpecial: /[^A-Za-z0-9]/.test(val),
    };
  }

  get newPasswordHasValue(): boolean {
    return !!(this.passwordForm?.get('newPassword')?.value);
  }

  // ── Password Strength Bar ──────────────────────────────────────────────────
  get passwordStrength(): { score: number; label: string; color: string } {
    const r = this.pwRule;
    const score = [r.minLength, r.hasUpper, r.hasNumber, r.hasSpecial].filter(Boolean).length;
    const map = [
      { score: 0, label: '',       color: '#e2e8f0' },
      { score: 1, label: 'Weak',   color: '#ef4444' },
      { score: 2, label: 'Fair',   color: '#f59e0b' },
      { score: 3, label: 'Good',   color: '#3b82f6' },
      { score: 4, label: 'Strong', color: '#10b981' },
    ];
    return map[score];
  }

  getBarColor(index: number): string {
    return index <= this.passwordStrength.score
      ? this.passwordStrength.color
      : '#e2e8f0';
  }

  // ── Data Loading ───────────────────────────────────────────────────────────
  loadUser(): void {
    // Production: inject AuthService and subscribe:
    // this.authService.currentUser$.pipe(takeUntil(this.destroy$)).subscribe(user => {
    //   this.currentUser = user;
    //   if (user) this.profileForm.patchValue(user);
    // });
    this.currentUser = {
      _id:        'u_001',
      firstName:  'Alexandra',
      lastName:   'Chen',
      email:      'alex.chen@company.io',
      department: 'Engineering',
      bio:        'Full-stack engineer passionate about building great products.',
    };
    this.profileForm.patchValue(this.currentUser);
  }

  // ── Tab ────────────────────────────────────────────────────────────────────
  setTab(tab: string): void {
    this.activeTab = tab;
  }

  // ── Profile ────────────────────────────────────────────────────────────────
  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      this.showSnack('Please fix the errors before saving.', 'error');
      return;
    }
    this.isSaving = true;
    // Production: this.userService.updateUser(this.currentUser._id, this.profileForm.value)
    //   .pipe(takeUntil(this.destroy$))
    //   .subscribe({ next: () => { ... }, error: (err) => { ... } });
    setTimeout(() => {
      this.currentUser = { ...this.currentUser, ...this.profileForm.value };
      this.isSaving = false;
      this.showSnack('Profile updated successfully!', 'success');
    }, 900);
  }

  // ── Password ───────────────────────────────────────────────────────────────
  changePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      this.showSnack('Please fix the errors before saving.', 'error');
      return;
    }
    this.isSaving = true;
    // Production: this.userService.changePassword(this.currentUser._id, this.passwordForm.value)
    //   .pipe(takeUntil(this.destroy$)).subscribe({ ... });
    setTimeout(() => {
      this.isSaving = false;
      this.passwordForm.reset();
      this.showSnack('Password changed successfully!', 'success');
    }, 1000);
  }

  // ── Notifications ──────────────────────────────────────────────────────────
  saveNotifications(): void {
    this.isSaving = true;
    setTimeout(() => {
      this.isSaving = false;
      this.showSnack('Notification preferences saved!', 'success');
    }, 600);
  }

  // ── Appearance ─────────────────────────────────────────────────────────────
  saveAppearance(): void {
    this.isSaving = true;
    localStorage.setItem('appTheme', this.appearance.theme);
    this.applyTheme(this.appearance.theme);
    setTimeout(() => {
      this.isSaving = false;
      this.showSnack('Appearance settings saved!', 'success');
    }, 500);
  }

  applyTheme(theme: string): void {
    document.documentElement.classList.remove('dark-mode', 'auto-mode');
    if (theme === 'dark') document.documentElement.classList.add('dark-mode');
    if (theme === 'auto') document.documentElement.classList.add('auto-mode');
  }

  // ── General ────────────────────────────────────────────────────────────────
  saveGeneral(): void {
    this.isSaving = true;
    setTimeout(() => {
      this.isSaving = false;
      this.showSnack('General settings saved!', 'success');
    }, 500);
  }

  // ── Data / Privacy ─────────────────────────────────────────────────────────
  exportData(): void {
    this.showSnack('Data export started — check your email shortly.', 'info');
  }

  logout(): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        type:         'warning',
        icon:         'logout',
        title:        'Sign Out',
        message:      'You will be signed out. Any unsaved changes will be lost.',
        confirmLabel: 'Sign Out',
      },
      panelClass: 'custom-dialog',
    });
    ref.afterClosed().subscribe(result => {
      if (result) {
        // this.authService.logout();
        this.router.navigate(['/login']);
      }
    });
  }

  deleteAccount(): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        type:         'danger',
        icon:         'delete_forever',
        title:        'Delete Account',
        message:      'This is permanent and cannot be undone. All your data will be erased immediately.',
        confirmLabel: 'Delete My Account',
        buttonColor:  'warn',
      },
      panelClass: 'custom-dialog',
    });
    ref.afterClosed().subscribe(result => {
      if (result) {
        this.isSaving = true;
        setTimeout(() => {
          this.isSaving = false;
          // this.authService.logout();
          this.router.navigate(['/login']);
        }, 1200);
      }
    });
  }

  // ── Helpers ────────────────────────────────────────────────────────────────
  showSnack(message: string, type: 'success' | 'error' | 'info' = 'success'): void {
    this.snackBar.open(message, '✕', {
      duration: 4000,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
      panelClass: [`snack-${type}`],
    });
  }

  getInitials(): string {
    const f = this.currentUser?.firstName?.[0] || '';
    const l = this.currentUser?.lastName?.[0] || '';
    return `${f}${l}`.toUpperCase();
  }

  get bioLength(): number {
    return this.profileForm?.get('bio')?.value?.length || 0;
  }

  hasError(form: FormGroup, field: string, error: string): boolean {
    const ctrl = form.get(field);
    return !!(ctrl?.hasError(error) && ctrl?.touched);
  }
}