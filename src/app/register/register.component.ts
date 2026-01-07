import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {

  registerForm!: FormGroup; // IMPORTANT

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  register() {
  if (this.registerForm.invalid) return;

  this.authService.register(this.registerForm.value).subscribe({
    next: (res: any) => {
      alert(res.message || res);
      this.router.navigate(['/login']);
    },
    error: (err) => {
      alert(err.error?.message || 'Registration failed');
    }
  });
}

}
