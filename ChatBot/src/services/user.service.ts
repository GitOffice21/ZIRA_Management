import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private usersSubject = new BehaviorSubject<any[]>([]);
  public users$ = this.usersSubject.asObservable();

  constructor(private apiService: ApiService) {}

  getAllUsers(): Observable<any> {
    return this.apiService.getAllUsers().pipe(
      tap((response) => {
        this.usersSubject.next(response.data);
      })
    );
  }

  getUserById(id: string): Observable<any> {
    return this.apiService.getUserById(id);
  }

  updateUser(id: string, userData: any): Observable<any> {
    return this.apiService.updateUser(id, userData).pipe(
      tap((response) => {
        const currentUsers = this.usersSubject.value;
        const updatedUsers = currentUsers.map(user =>
          user._id === id ? response.data : user
        );
        this.usersSubject.next(updatedUsers);
      })
    );
  }

  get users(): any[] {
    return this.usersSubject.value;
  }
}