import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:3000/api';
  private tokenSubject = new BehaviorSubject<string | null>(
    localStorage.getItem('token')
  );

  constructor(private http: HttpClient) {}

  // Get authorization header
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  // ==================== AUTH ENDPOINTS ====================
  
  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register`, userData).pipe(
      tap((response: any) => {
        if (response.token) {
          localStorage.setItem('token', response.token);
          this.tokenSubject.next(response.token);
        }
      })
    );
  }

login(data: { email: string; password: string }): Observable<any> {
  return this.http.post(`${this.apiUrl}/auth/login`, data).pipe(
    tap((response: any) => {
      if (response?.token) {
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        this.tokenSubject.next(response.token);
      }
    })
  );
}


  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.tokenSubject.next(null);
  }

  getCurrentUser(): Observable<any> {
    return this.http.get(`${this.apiUrl}/auth/me`, {
      headers: this.getHeaders()
    });
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getTokenObservable(): Observable<string | null> {
    return this.tokenSubject.asObservable();
  }

  // ==================== TIME LOG ENDPOINTS ====================

  createTimeLog(timeLogData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/timeLogs`, timeLogData, {
      headers: this.getHeaders()
    });
  }

  getUserTimeLogs(filters?: any): Observable<any> {
    let queryParams = '';
    if (filters) {
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.status) params.append('status', filters.status);
      queryParams = params.toString() ? `?${params.toString()}` : '';
    }

    return this.http.get(`${this.apiUrl}/timeLogs/user/logs${queryParams}`, {
      headers: this.getHeaders()
    });
  }

  getAllTimeLogs(filters?: any): Observable<any> {
    let queryParams = '';
    if (filters) {
      const params = new URLSearchParams();
      if (filters.userId) params.append('userId', filters.userId);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.status) params.append('status', filters.status);
      queryParams = params.toString() ? `?${params.toString()}` : '';
    }

    return this.http.get(`${this.apiUrl}/timeLogs${queryParams}`, {
      headers: this.getHeaders()
    });
  }

  updateTimeLog(id: string, timeLogData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/timeLogs/${id}`, timeLogData, {
      headers: this.getHeaders()
    });
  }

  deleteTimeLog(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/timeLogs/${id}`, {
      headers: this.getHeaders()
    });
  }

  // ==================== USER ENDPOINTS ====================

  getAllUsers(): Observable<any> {
    return this.http.get(`${this.apiUrl}/users`, {
      headers: this.getHeaders()
    });
  }

  getUserById(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/${id}`, {
      headers: this.getHeaders()
    });
  }

  createUser(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/users`, userData, {
      headers: this.getHeaders()
    });
  }

  updateUser(id: string, userData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/${id}`, userData, {
      headers: this.getHeaders()
    });
  }

  deleteUser(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/users/${id}`, {
      headers: this.getHeaders()
    });
  }

  // ==================== PROJECT ENDPOINTS ====================

  getAllProjects(): Observable<any> {
    return this.http.get(`${this.apiUrl}/projects`, {
      headers: this.getHeaders()
    });
  }

  getProjectById(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/projects/${id}`, {
      headers: this.getHeaders()
    });
  }

  createProject(projectData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/projects`, projectData, {
      headers: this.getHeaders()
    });
  }

  updateProject(id: string, projectData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/projects/${id}`, projectData, {
      headers: this.getHeaders()
    });
  }

  deleteProject(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/projects/${id}`, {
      headers: this.getHeaders()
    });
  }

  // ==================== RESOURCE ENDPOINTS ====================

  getAllResources(): Observable<any> {
    return this.http.get(`${this.apiUrl}/resources`, {
      headers: this.getHeaders()
    });
  }

  createResource(resourceData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/resources`, resourceData, {
      headers: this.getHeaders()
    });
  }

  updateResource(id: string, resourceData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/resources/${id}`, resourceData, {
      headers: this.getHeaders()
    });
  }

  deleteResource(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/resources/${id}`, {
      headers: this.getHeaders()
    });
  }

  // Health check
  healthCheck(): Observable<any> {
    return this.http.get(`${this.apiUrl}/health`);
  }
}