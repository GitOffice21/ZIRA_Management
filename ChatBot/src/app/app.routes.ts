import { Routes } from '@angular/router';
import { LoginComponent } from './Login/login/login.component';
import { DashboardComponent } from '../Components/dashboard/dashboard.component';
import { TimeLogComponent } from '../Components/time-log/time-log.component';
import { UsersComponent } from '../Components/users/users.component';
import { ProjectsComponent } from '../Components/projects/projects.component';
import { SettingsComponent } from '../Components/settings/settings.component';
import { ResourceManagementComponent } from '../Components/resource-management/resource-management.component';
// import { FileuploadworkflowComponent } from '../Components/fileuploadworkflow/fileuploadworkflow.component';
import { AuthGuard } from '../services/auth.guard';
import { RegisterComponent } from './Login/register/register.component';



export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'time-logs', component: TimeLogComponent, canActivate: [AuthGuard] },
  { path: 'users', component: UsersComponent, canActivate: [AuthGuard] },
  { path: 'projects', component: ProjectsComponent, canActivate: [AuthGuard] },
  { path: 'settings', component: SettingsComponent, canActivate: [AuthGuard] },
  { path: 'resources', component: ResourceManagementComponent, canActivate: [AuthGuard] },
    // { path: 'valentine', component: ValentineComponent },
  // { path: 'file-upload', component: FileuploadworkflowComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: '/login' }

];