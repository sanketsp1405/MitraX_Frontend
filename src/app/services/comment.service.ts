import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Comment } from '../models/comment.model'; // ✅ IMPORTANT
import { CommentRequest } from '../models/comment-request.model';

@Injectable({ providedIn: 'root' })
export class CommentService {

  private baseUrl = 'http://localhost:8080/comments';

  constructor(private http: HttpClient) {}

  getComments(postId: number) {
    return this.http.get<Comment[]>(`${this.baseUrl}/${postId}`);
  }

  addComment(comment: CommentRequest) {
    return this.http.post<Comment>(this.baseUrl, comment);
  }
}
