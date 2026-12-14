import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent implements OnInit {
  loginform!: FormGroup;
  loginVaildbtn = false;
  submitting = false;
  errorMessage = '';

  private returnUrl: string | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private auth: AuthService,
    private dialog: MatDialog
  ) {
    this.loginform = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    // This used to throw 'Method not implemented.', which broke the page.
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
  }

  login() {
    this.loginVaildbtn = true;
    this.errorMessage = '';
    if (this.loginform.invalid) return this.loginform.markAllAsTouched();

    const { email, password } = this.loginform.value;
    this.submitting = true;

    // The server checks the credentials and decides the role; the browser is
    // only told the outcome.
    this.auth.login(email, password).subscribe({
      next: (session) => {
        this.submitting = false;
        if (this.returnUrl) {
          this.router.navigateByUrl(this.returnUrl);
        } else {
          this.router.navigate([session.user.role === 'admin' ? '/admin' : '/products']);
        }
      },
      error: (err) => {
        this.submitting = false;
        this.errorMessage =
          err?.error?.error || err?.error?.message || 'Could not sign in. Please try again.';
      },
    });
  }
}
