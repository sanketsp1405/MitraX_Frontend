import { Component, OnInit } from '@angular/core';
import { PostService } from '../services/post.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {

  posts: any[] = [];
  newPost: any = {
    content: '',
    file: null,
    type: 'text'
  };

  loading = false;

  constructor(private postService: PostService) {}

  ngOnInit(): void {
    this.loadFeed();
  }

loadFeed() {
  this.loading = true;
  this.postService.getFeed().subscribe({
    next: (data: any[]) => {
      // Ensure every post has a user object
      this.posts = data.map(post => ({
        ...post,
        liked: false,
        likesCount: 0,
        user: post.user || { username: 'User', profilePic: 'https://via.placeholder.com/40' }
      }));

      // load likes count
      this.posts.forEach(post => {
        this.postService.getLikesCount(post.id).subscribe(count => {
          post.likesCount = count;
        });
      });

      this.loading = false;
    },
    error: () => this.loading = false
  });
}

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.newPost.file = file;
      this.newPost.type = file.type.startsWith('image') ? 'image' : 'video';
    }
  }

  createPost() {
    if (!this.newPost.content && !this.newPost.file) return;

    this.postService.addPost(this.newPost.content, this.newPost.file).subscribe({
      next: () => {
        this.newPost = { content: '', file: null, type: 'text' };
        this.loadFeed();
      },
      error: err => console.error(err)
    });
  }

  getImageUrl(post: any) {
    return post.imageUrl ? `http://localhost:8080${post.imageUrl}` : null;
  }

  toggleLike(post: any) {
    if (post.liked) {
      this.postService.unlikePost(post.id).subscribe(() => {
        post.liked = false;
        post.likesCount--;
      });
    } else {
      this.postService.likePost(post.id).subscribe(() => {
        post.liked = true;
        post.likesCount++;
      });
    }
  }
}
