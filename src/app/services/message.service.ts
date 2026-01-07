import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Message } from '../models/message.model';

@Injectable({
  providedIn: 'root'
})
export class MessageService {

  private baseUrl = 'http://localhost:8080/messages';

  constructor(private http: HttpClient) {}

 getConversations(userId: number): Observable<Message[]> {
  const params = new HttpParams().set('userId', userId);
  return this.http.get<Message[]>(`${this.baseUrl}/conversations`, { params });
}

  getChat(user1: number, user2: number): Observable<Message[]> {
    const params = new HttpParams().set('user1', user1).set('user2', user2);
    return this.http.get<Message[]>(`${this.baseUrl}/chat`, { params });
  }

sendMessage(senderId: number, receiverId: number, text: string) {
  return this.http.post<Message>(`${this.baseUrl}/send`, {
    senderId,
    receiverId,
    content: text  // ✅ must match backend DTO
  });
}

}
