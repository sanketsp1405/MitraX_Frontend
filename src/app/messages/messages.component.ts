import { Component, OnInit } from '@angular/core';
import { MessageService } from '../services/message.service';
import { NotificationService } from '../services/notification.service'; // ✅ import
import { Message } from '../models/message.model';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-messages',
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.css']
})
export class MessagesComponent implements OnInit {

  myId = Number(localStorage.getItem('userId')); // 🔐 logged-in user id
  selectedUserId!: number;

  conversations: Message[] = [];
  chatMessages: Message[] = [];
  newMessage = '';

  constructor(
    private messageService: MessageService,
    private notificationService: NotificationService, // ✅ inject here
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.loadConversations();

    // ✅ Auto open chat if navigated from friends
    this.route.queryParams.subscribe(params => {
      if (params['user']) {
        this.openChat(Number(params['user']));
      }
    });
  }

  // ✅ Load all conversations
  loadConversations() {
    this.messageService.getConversations(this.myId)
      .subscribe(data => this.conversations = data);
  }

  // ✅ Open chat
  openChat(userId: number) {
    this.selectedUserId = userId;
    this.messageService.getChat(this.myId, userId)
      .subscribe(data => {
        this.chatMessages = data;

        // Scroll to bottom
        setTimeout(() => {
          const box = document.querySelector('.chat-box');
          box?.scrollTo({ top: box.scrollHeight });
        });
      });
  }

  // ✅ Send message
  send() {
    if (!this.newMessage.trim() || !this.selectedUserId) return;

   this.messageService
  .sendMessage(this.myId, this.selectedUserId, this.newMessage)
  .subscribe({
    next: (msg) => {
      this.chatMessages.push(msg);
      this.newMessage = '';

      // 🔔 Trigger notification refresh in Navbar
      this.notificationService.triggerRefresh();

      setTimeout(() => {
        const box = document.querySelector('.chat-box');
        if (box) box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
      });
    }
  });

  }

}
