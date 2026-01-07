import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { Notification } from '../models/notification.model'; // ✅ use model

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private apiUrl = 'http://localhost:8080/notifications';
  private refreshSubject = new Subject<void>();

  notificationRefresh$ = this.refreshSubject.asObservable();

  constructor(private http: HttpClient) {}

  triggerRefresh() {
    this.refreshSubject.next();
  }

  getMyNotifications(): Observable<Notification[]> {
    const userId = localStorage.getItem('userId');
    const params = new HttpParams().set('userId', userId!);
    return this.http.get<Notification[]>(this.apiUrl, { params });
  }

  markAsRead(id: number) {
    return this.http.put(`${this.apiUrl}/${id}/read`, null);
  }

  markAllAsRead() {
    const userId = localStorage.getItem('userId');
    return this.http.put(`${this.apiUrl}/read-all`, null, { params: { userId: userId! } });
  }
}
export { Notification };

