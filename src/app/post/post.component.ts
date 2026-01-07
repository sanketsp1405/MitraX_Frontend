import { Component, Input, OnInit } from '@angular/core';
import { LikeService } from '../services/like.service';

@Component({
  selector: 'app-post',
  templateUrl: './post.component.html'
})
export class PostComponent implements OnInit {

   @Input() post: any;// mark as definitely assigned to fix TS strict init error

  likesCount = 0;
  liked = false;

  constructor(private likeService: LikeService) {}

  ngOnInit(): void {
    // guard if post is not provided yet
    if (!this.post?.id) {
      return;
    }

    this.likeService.count(this.post.id)
      .subscribe(c => this.likesCount = c);

    this.likeService.check(this.post.id)
      .subscribe(r => this.liked = r);
  }

  toggleLike(): void {
    if (!this.post?.id) {
      return;
    }

    if (this.liked) {
      this.likeService.unlike(this.post.id).subscribe(() => {
        this.likesCount--;
        this.liked = false;
      });
    } else {
      this.likeService.like(this.post.id).subscribe(() => {
        this.likesCount++;
        this.liked = true;
      });
    }
  }
  
}
