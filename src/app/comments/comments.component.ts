import { Component, Input, OnInit } from '@angular/core';
import { CommentService } from '../services/comment.service';
import { CommentRequest } from '../models/comment-request.model';
import { Comment } from '../models/comment.model';
import { AuthService } from '../services/auth.service'; // ✅ import AuthService

@Component({
  selector: 'app-comments',
  templateUrl: './comments.component.html',
  styleUrls: ['./comments.component.css']
})
export class CommentsComponent implements OnInit {

  @Input() postId!: number;
  comments: Comment[] = [];
  commentText = '';
  myUserId!: number; // remove static 1

  showComments = false;

  constructor(
    private commentService: CommentService,
    private authService: AuthService // ✅ inject AuthService
  ) {}

  ngOnInit() {
    // Get the logged-in user ID dynamically from AuthService / localStorage
    const userId = localStorage.getItem('userId');
    this.myUserId = userId ? +userId : 0; // convert string to number
    this.loadComments();
  }

  toggleComments() {
    this.showComments = !this.showComments;
  }

  loadComments() {
    this.commentService.getComments(this.postId)
      .subscribe(res => this.comments = res);
  }

  addComment() {
    if (!this.commentText.trim()) return;

    const comment: CommentRequest = {
      postId: this.postId,
      userId: this.myUserId,       // ✅ now dynamic
      commentText: this.commentText
    };

    this.commentService.addComment(comment).subscribe(() => {
      this.commentText = '';
      this.loadComments();
    });
  }

}
