import { Component, OnInit } from '@angular/core';
import { NotificationService, Notification } from '../services/notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css']
})
export class NotificationsComponent implements OnInit {

  notifications: Notification[] = [];
  private sub!: Subscription;

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.loadNotifications();

    // 🔔 Reactively reload notifications on trigger
    this.sub = this.notificationService.notificationRefresh$.subscribe(() => {
      this.loadNotifications();
    });
  }

  ngOnDestroy(): void {
    // 🔒 prevent memory leaks
    this.sub?.unsubscribe();
  }

  loadNotifications() {
    this.notificationService.getMyNotifications().subscribe({
      next: data => {
        // sort newest first
        this.notifications = data.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      },
      error: err => console.error('Failed to fetch notifications', err)
    });
  }

  markAsRead(notification: Notification) {
    if (!notification.isRead) {
      this.notificationService.markAsRead(notification.id).subscribe(() => {
        notification.isRead = true;
      });
    }
  }

  markAllAsRead() {
    this.notificationService.markAllAsRead().subscribe(() => {
      this.notifications.forEach(n => n.isRead = true);
    });
  }
}
