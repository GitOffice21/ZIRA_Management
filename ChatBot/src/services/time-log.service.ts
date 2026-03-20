import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class TimeLogService {
  private timeLogsSubject = new BehaviorSubject<any[]>([]);
  public timeLogs$ = this.timeLogsSubject.asObservable();

  private summarySubject = new BehaviorSubject<any>({
    totalHours: 0,
    billableHours: 0,
    nonBillableHours: 0,
    totalLogs: 0
  });
  public summary$ = this.summarySubject.asObservable();

  constructor(private apiService: ApiService) {}

  createTimeLog(timeLogData: any): Observable<any> {
    return this.apiService.createTimeLog(timeLogData).pipe(
      tap((response) => {
        const currentLogs = this.timeLogsSubject.value;
        this.timeLogsSubject.next([response.data, ...currentLogs]);
      })
    );
  }

  getUserTimeLogs(filters?: any): Observable<any> {
    return this.apiService.getUserTimeLogs(filters).pipe(
      tap((response) => {
        this.timeLogsSubject.next(response.data);
        if (response.summary) {
          this.summarySubject.next(response.summary);
        }
      })
    );
  }

  getAllTimeLogs(filters?: any): Observable<any> {
    return this.apiService.getAllTimeLogs(filters).pipe(
      tap((response) => {
        this.timeLogsSubject.next(response.data);
      })
    );
  }

  updateTimeLog(id: string, timeLogData: any): Observable<any> {
    return this.apiService.updateTimeLog(id, timeLogData).pipe(
      tap((response) => {
        const currentLogs = this.timeLogsSubject.value;
        const updatedLogs = currentLogs.map(log => 
          log._id === id ? response.data : log
        );
        this.timeLogsSubject.next(updatedLogs);
      })
    );
  }

  deleteTimeLog(id: string): Observable<any> {
    return this.apiService.deleteTimeLog(id).pipe(
      tap(() => {
        const currentLogs = this.timeLogsSubject.value;
        const filteredLogs = currentLogs.filter(log => log._id !== id);
        this.timeLogsSubject.next(filteredLogs);
      })
    );
  }

  get timeLogs(): any[] {
    return this.timeLogsSubject.value;
  }

  get summary(): any {
    return this.summarySubject.value;
  }
}