export interface Comment {
  id: number;
  postId: number;
  commentText: string;
  createdAt: Date;
  userId: number;
  userName: string; // ✅ user who added the comment
}
