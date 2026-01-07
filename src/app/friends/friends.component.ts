import { Component, OnInit } from '@angular/core';
import { UserService } from '../services/user.service';
import { Router } from '@angular/router';

export interface Friend {
  id: number;
  username: string;
  profilePic?: string;
}

export interface FriendRequest {
  id: number;
  sender: { id: number; username: string; profilePic?: string };
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
}

@Component({
  selector: 'app-friends',
  templateUrl: './friends.component.html',
  styleUrls: ['./friends.component.css']
})
export class FriendsComponent implements OnInit {

  friends: Friend[] = [];
  requests: FriendRequest[] = [];
  errorMsg = '';

  constructor(private userService: UserService, private router: Router) {}

  ngOnInit(): void {
    this.loadFriends();
    this.loadRequests();
  }

  loadFriends() {
    this.userService.getMyFriends().subscribe({
      next: data => this.friends = data,
      error: () => this.errorMsg = 'Failed to load friends'
    });
  }

  loadRequests() {
    this.userService.getPendingRequests().subscribe({
      next: data => this.requests = data,
      error: () => console.error('Failed to load friend requests')
    });
  }

  accept(requestId: number) {
    this.userService.acceptRequest(requestId).subscribe(() => {
      this.loadFriends();   // Add new friend
      this.loadRequests();  // Remove from pending
    });
  }

  reject(requestId: number) {
    this.userService.rejectRequest(requestId).subscribe(() => {
      this.loadRequests();  // Remove from pending
    });
  }

removeFriend(friendId: number) {
  if(confirm('Are you sure you want to remove this friend?')) {
    this.userService.removeFriend(friendId).subscribe(() => {
      // Remove friend from local list immediately
      this.friends = this.friends.filter(f => f.id !== friendId);
    });
  }
}


  messageFriend(friendId: number) {
    const isFriend = this.friends.some(f => f.id === friendId);
    if (isFriend) {
      this.router.navigate(['/messages'], { queryParams: { user: friendId } });
    } else {
      alert('You can only message users who are your friends.');
    }
  }
}
