import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class LikeService {

  private baseUrl = 'http://localhost:8080/post';

  constructor(private http: HttpClient) {}

  like(postId: number) {
    const userId = localStorage.getItem('userId');
    return this.http.post(
      `${this.baseUrl}/${postId}/like`,
      null,
      { params: { userId: userId! } }
    );
  }

  unlike(postId: number) {
    const userId = localStorage.getItem('userId');
    return this.http.delete(
      `${this.baseUrl}/${postId}/like`,
      { params: { userId: userId! } }
    );
  }

  count(postId: number) {
    return this.http.get<number>(
      `${this.baseUrl}/${postId}/likes/count`
    );
  }

  check(postId: number) {
    const userId = localStorage.getItem('userId');
    return this.http.get<boolean>(
      `${this.baseUrl}/${postId}/likes/check`,
      { params: { userId: userId! } }
    );
  }
}
