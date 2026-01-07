import { Component, OnInit } from '@angular/core';
import { UserService } from '../services/user.service';
import { ActivatedRoute } from '@angular/router';
import { NotificationService } from '../services/notification.service';

// Use the imported UserProfile if exists in models, otherwise extend it
export interface UserProfile {
  id: number;
  username: string;
  email: string;
  bio?: string;
  profilePic?: string;
  coverPhoto?: string;
  friends?: Array<{ id: number; username: string }>; // optional
}

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {

  sentRequests = new Set<number>();

  user!: UserProfile;
  editForm!: Partial<UserProfile>;

  editing = false;
  successMsg = '';
  errorMsg = '';

  selectedFiles: { [key: string]: File } = {};
  preview: { [key: string]: string } = {};

  isOwnProfile = true;
  myId = Number(localStorage.getItem('userId'));

  constructor(
    private userService: UserService,
    private route: ActivatedRoute,
    private notificationService: NotificationService // 🔔 Inject NotificationService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const userId = params.get('id');

      if (userId && Number(userId) !== this.myId) {
        // Viewing other user's profile
        this.isOwnProfile = false;
        this.loadOtherUserProfile(+userId);
      } else {
        // Viewing own profile
        this.isOwnProfile = true;
        this.loadMyProfile();
      }
    });
  }

  // Load own profile
  loadMyProfile() {
    this.userService.getMyProfile().subscribe(
      (user: UserProfile) => {
        this.user = { ...user, friends: user.friends || [] };
        this.editForm = { ...user };
        this.initPreview(user);
      },
      () => this.errorMsg = 'Failed to load profile'
    );
  }

  // Load other user's profile
  loadOtherUserProfile(userId: number) {
    this.userService.getUserById(userId).subscribe(
      (user: UserProfile) => {
        this.user = { ...user, friends: user.friends || [] };
        this.initPreview(user);
      },
      () => this.errorMsg = 'Failed to load user profile'
    );
  }

  private initPreview(user: UserProfile) {
    if (user.profilePic) this.preview['profilePic'] = user.profilePic;
    if (user.coverPhoto) this.preview['coverPhoto'] = user.coverPhoto;
  }

  editProfile() {
    if (!this.isOwnProfile) return;
    this.editing = true;
    this.successMsg = '';
    this.errorMsg = '';
  }

  cancelEdit() {
    this.editing = false;
    this.editForm = { ...this.user };
  }

  onFileSelected(event: any, type: 'profilePic' | 'coverPhoto') {
    const file = event.target.files[0];
    if (!file) return;

    this.selectedFiles[type] = file;

    const reader = new FileReader();
    reader.onload = () => this.preview[type] = reader.result as string;
    reader.readAsDataURL(file);
  }

  saveProfile() {
    if (!this.isOwnProfile) return;

    const formData = new FormData();
    formData.append('username', this.editForm.username || '');
    formData.append('email', this.editForm.email || '');
    formData.append('bio', this.editForm.bio || '');

    if (this.selectedFiles['profilePic'])
      formData.append('profilePic', this.selectedFiles['profilePic']);

    if (this.selectedFiles['coverPhoto'])
      formData.append('coverPhoto', this.selectedFiles['coverPhoto']);

    this.userService.updateUserFormData(this.user.id, formData).subscribe(
      (updatedUser: UserProfile) => {
        this.user = { ...updatedUser, friends: updatedUser.friends || [] };
        this.editing = false;
        this.successMsg = 'Profile updated successfully';
      },
      () => this.errorMsg = 'Error updating profile'
    );
  }

  // ✅ ADD FRIEND
  sendRequest(userId: number) {
    if (this.sentRequests.has(userId)) {
      alert('You already sent a friend request');
      return;
    }

    this.userService.sendFriendRequest(userId).subscribe({
      next: () => {
        this.sentRequests.add(userId);

        // 🔔 Trigger notification refresh in Navbar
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

  // ✅ Check if the user is already a friend
  isFriend(userId: number): boolean {
    if (!this.user || !Array.isArray(this.user.friends)) return false;
    return this.user.friends.some(f => f.id === userId);
  }
}
