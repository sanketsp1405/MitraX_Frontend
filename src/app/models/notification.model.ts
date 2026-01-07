export interface Notification {
  id: number;
  message: string;
  type: 'friend_request' | 'message' | 'other';
  isRead: boolean;
  createdAt: string;
  senderId?: number;
  senderName?: string;
  senderProfilePic?: string;
}
