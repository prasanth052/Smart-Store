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
  private returnUrl: string | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private auth: AuthService,
    private dialog: MatDialog
  ) {
    this.loginform = this.fb.group({
      username: ['admin', [Validators.required]],
      // password: ['admin', [Validators.required, Validators.minLength(8)]],
      password: ['admin', Validators.required],
    });
  }
  ngOnInit(): void {
    // This used to throw 'Method not implemented.' on every load, which broke
    // the login page outright.
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
  }
  loginVaildbtn = false;
  login() {
    this.loginVaildbtn = true;
    if (this.loginform.invalid) return this.loginform.markAsTouched();
    let user = this.loginform.get('username')?.value;
    let password = this.loginform.get('password')?.value;
    
    // The credentials are still compared here in the browser; moving that
    // check to the server is what would make this a real sign-in.
    const isAdmin = user == 'admin' && password == 'admin';
    this.auth.startSession(user, isAdmin ? 'admin' : 'customer');

    if (this.returnUrl) {
      this.router.navigateByUrl(this.returnUrl);
    } else {
      this.router.navigate([isAdmin ? '/admin' : '/products']);
    }
  }
}
