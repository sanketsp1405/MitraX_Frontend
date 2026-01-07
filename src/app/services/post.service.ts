import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PostService {
  private baseUrl = 'http://localhost:8080/posts';

  constructor(private http: HttpClient) {}

  getMyPosts(): Observable<any[]> {
    const userId = localStorage.getItem('userId');
    return this.http.get<any[]>(`${this.baseUrl}/user/${userId}`);
  }

  getFeed(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/feed`);
  }

  addPost(content: string, imageFile?: File) {
    const userId = localStorage.getItem('userId');
    const formData = new FormData();
    formData.append('userId', userId!);
    formData.append('content', content);
    if (imageFile) formData.append('imageFile', imageFile);

    return this.http.post(`${this.baseUrl}/`, formData);
  }

  deletePost(postId: number) {
    return this.http.delete(`${this.baseUrl}/${postId}`);
  }

  // ===== LIKE METHODS =====
  likePost(postId: number): Observable<any> {
    const userId = localStorage.getItem('userId');
    return this.http.post(`${this.baseUrl}/${postId}/like?userId=${userId}`, {});
  }

  unlikePost(postId: number): Observable<any> {
    const userId = localStorage.getItem('userId');
    return this.http.delete(`${this.baseUrl}/${postId}/like?userId=${userId}`);
  }

  getLikesCount(postId: number): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/${postId}/likes`);
  }
}
