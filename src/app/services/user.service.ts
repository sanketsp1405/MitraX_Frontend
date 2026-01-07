import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Friend } from '../friends/friends.component';
import { UserProfile } from '../models/user-profile';

@Injectable({
  providedIn: 'root'
})
export class UserService {

private friendsUrl = 'http://localhost:8080/friends';
private userUrl = 'http://localhost:8080/user';
private authUrl = 'http://localhost:8080/auth';


  constructor(private http: HttpClient) {}

  updateUserFormData(userId: number, formData: FormData) {
    return this.http.patch<any>(
      `${this.userUrl}/${userId}`,
      formData
    );
  }

  getMyProfile(): Observable<UserProfile> {
    const userId = localStorage.getItem('userId');
    return this.http.get<UserProfile>(`${this.authUrl}/me`, {
      params: { userId: userId! }
    });
  }

  getMyFriends(): Observable<Friend[]> {
    const userId = localStorage.getItem('userId');
    return this.http.get<Friend[]>(`${this.friendsUrl}/`, {
      params: { userId: userId! }
    });
  }

  getPendingRequests(): Observable<any[]> {
    const userId = localStorage.getItem('userId');
    return this.http.get<any[]>(`${this.friendsUrl}/requests`, {
      params: { userId: userId! }
    });
  }

  sendFriendRequest(receiverId: number): Observable<string> {
    const senderId = localStorage.getItem('userId');
    return this.http.post(
      `${this.friendsUrl}/request/${receiverId}`,
      null,
      { params: { senderId: senderId! }, responseType: 'text' }
    );
  }

  acceptRequest(requestId: number): Observable<string> {
    return this.http.post(
      `${this.friendsUrl}/accept/${requestId}`,
      null,
      { responseType: 'text' }
    );
  }

  rejectRequest(requestId: number): Observable<string> {
    return this.http.post(
      `${this.friendsUrl}/reject/${requestId}`,
      null,
      { responseType: 'text' }
    );
  }

  // ✅ Remove friend
  removeFriend(friendId: number) {
    const userId = localStorage.getItem('userId');
    return this.http.delete(
      `${this.friendsUrl}/remove`,
      {
        params: { userId: userId!, friendId },
        responseType: 'text'
      }
    );
  }

  searchUsers(name: string): Observable<UserProfile[]> {
    const params = new HttpParams().set('name', name);
    return this.http.get<UserProfile[]>(`${this.userUrl}/search`, { params });
  }

  getUserById(userId: number) {
    return this.http.get<any>(`${this.userUrl}/${userId}`);
  }
}
