import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private baseUrl = 'http://localhost:8080/auth';

  constructor(private http: HttpClient) {}

  // ✅ LOGIN (Angular only sends request)
  login(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/login`, data);
  }

  // ✅ REGISTER
  register(data: any): Observable<any> {
    return this.http.post(
      `${this.baseUrl}/register`,
      data,
      { responseType: 'text' }
    );
  }

  saveAuthData(token: string, userId: number) {
    localStorage.setItem('authToken', token);
    localStorage.setItem('userId', userId.toString());
  }

  logout() {
    localStorage.clear();
  }
}
