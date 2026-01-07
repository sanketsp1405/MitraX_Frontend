import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {

  loginForm: FormGroup;
  errorMsg = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

 login() {
  if (this.loginForm.invalid) return;

  this.authService.login(this.loginForm.value).subscribe({
  next: (res) => {
    localStorage.setItem('token', res.token);
    localStorage.setItem('userId', res.userId);
    this.router.navigate(['/home']);
  },
  error: () => alert('Login failed')
});

}

}
