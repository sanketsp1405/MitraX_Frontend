import { Component, OnInit, HostListener } from '@angular/core';
import { UserService } from '../services/user.service';
import { UserProfile } from '../models/user-profile';
import { Router } from '@angular/router';
import { NotificationService } from '../services/notification.service';
import { Notification } from '../models/notification.model';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {

  sentRequests = new Set<number>();
  searchText = '';
  results: UserProfile[] = [];
  showDropdown = false;

  notifications: Notification[] = [];
  showNotifications = false;

  myId = Number(localStorage.getItem('userId'));
  userProfile: UserProfile | null = null;

  constructor(
    private userService: UserService,
    private notificationService: NotificationService,
    private router: Router
  ) { }

  ngOnInit() {
    this.loadProfile();
    this.loadNotifications();

    this.notificationService.notificationRefresh$.subscribe(() => {
      this.loadNotifications();
    });
  }

  loadProfile() {
    if (this.myId) {
      this.userService.getUserById(this.myId).subscribe({
        next: res => this.userProfile = res,
        error: err => console.error(err)
      });
    }
  }

  loadNotifications() {
    this.notificationService.getMyNotifications().subscribe({
      next: res => {
        this.notifications = res.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      },
      error: err => console.error(err)
    });
  }

  unreadCount() {
    return this.notifications.filter(n => !n.isRead).length;
  }

  toggleNotifications(event?: Event) {
    event?.stopPropagation();
    this.showNotifications = !this.showNotifications;

    if (this.showNotifications && this.unreadCount() > 0) {
      this.notificationService.markAllAsRead().subscribe(() => {
        this.loadNotifications();
      });
    }
  }

  // Handle notification click
  handleNotificationClick(n: Notification, event: Event) {
    event.stopPropagation();

    if (!n.isRead) {
      this.notificationService.markAsRead(n.id).subscribe(() => n.isRead = true);
    }

    if (n.type === 'friend_request' && n.senderId) {
      this.router.navigate(['/user', n.senderId]);
    } else if (n.type === 'message' && n.senderId) {
      this.router.navigate(['/messages'], { queryParams: { user: n.senderId } });
    }

    this.showNotifications = false;
  }

  acceptRequest(n: Notification) {
    if (!n.senderId) return;

    this.userService.acceptRequest(n.senderId).subscribe({
      next: () => {
        alert('Friend request accepted');
        this.loadNotifications();
      },
      error: err => alert('Failed to accept request')
    });
  }

  rejectRequest(n: Notification) {
    if (!n.senderId) return;

    this.userService.rejectRequest(n.senderId).subscribe({
      next: () => {
        alert('Friend request rejected');
        this.loadNotifications();
      },
      error: err => alert('Failed to reject request')
    });
  }

  search() {
    if (!this.searchText.trim()) {
      this.results = [];
      this.showDropdown = false;
      return;
    }

    this.userService.searchUsers(this.searchText).subscribe({
      next: res => {
        this.results = res;
        this.showDropdown = true;
      },
      error: () => {
        this.results = [];
        this.showDropdown = false;
      }
    });
  }

  openProfile(userId: number) {
    this.showDropdown = false;
    this.searchText = '';
    this.router.navigate(['/user', userId]);
  }

  sendRequest(userId: number) {
    if (this.sentRequests.has(userId)) {
      alert('You already sent a friend request');
      return;
    }

    this.userService.sendFriendRequest(userId).subscribe({
      next: () => {
        this.sentRequests.add(userId);
        this.notificationService.triggerRefresh();
        alert('Friend request sent');
      },
      error: err => {
        if (err.status === 409) {
          this.sentRequests.add(userId);
          alert('You already sent a friend request');
        } else {
          alert('Failed to send request');
        }
      }
    });
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  @HostListener('document:click')
  closeOnOutsideClick() {
    this.showNotifications = false;
    this.showDropdown = false;
  }
}
