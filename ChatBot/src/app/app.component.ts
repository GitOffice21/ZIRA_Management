import { Component, OnInit } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';
import { Observable } from 'rxjs';
import {  ViewChild, ElementRef, HostListener } from '@angular/core';
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'ZIRA';
  sidebarCollapsed = false;
  isAuthenticated = false;
  isLoginPage = false;

  isDropdownOpen = false;
  @ViewChild('dropdownWrapper') dropdownWrapper!: ElementRef;
  
  menuItems = [
    { label: 'Dashboard', route: '/dashboard', icon: 'home', active: true },
    { label: 'Projects', route: '/projects', icon: 'folder', active: false },
    { label: 'Time Logs', route: '/time-logs', icon: 'clock', active: false },
    { label: 'Resources', route: '/resources', icon: 'tool', active: false },
    { label: 'Team', route: '/users', icon: 'users', active: false },
    { label: 'Settings', route: '/settings', icon: 'settings', active: false }
  ];
  loggedInUser$!: Observable<any>;
  constructor(
    private authService: AuthService,
    private router: Router,
     private eRef: ElementRef
  ) {
      this.loggedInUser$ = this.authService.currentUser$;
  }
   

  ngOnInit(): void {
    this.authService.isLoggedIn$.subscribe(isLoggedIn => {
      this.isAuthenticated = isLoggedIn;
    });

    this.router.events.subscribe(() => {
      const url = this.router.url;
      this.isLoginPage = url.includes('login') || url.includes('register');
    });
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  navigateTo(route: string): void {
    this.menuItems.forEach(item => {
      item.active = item.route === route;
    });
    this.router.navigate([route]);
  }

  logout(event: Event): void {
     event.stopPropagation();
    this.authService.logout();
    this.router.navigate(['/login']);
  }

 toggleDropdown(event: Event) {
    event.stopPropagation();
    this.isDropdownOpen = !this.isDropdownOpen;
  }

    goToProfile(event: Event) {
    event.stopPropagation();
    this.router.navigate(['/profile']);
  }


  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    if (this.dropdownWrapper &&
        !this.dropdownWrapper.nativeElement.contains(event.target)) {
      this.isDropdownOpen = false;
    }
  }
}
