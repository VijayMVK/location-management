import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AccountService } from 'app/core/services/account.service';

@Injectable()
export class TokenInterceptor implements HttpInterceptor {
  private readonly accountService = inject(AccountService);


  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    const authenticatedRequest = request.url.includes('user-details-token') ? request: request.clone({
      headers: request.headers.set('Authorization', `Bearer ${this.accountService.getToken()}`)
    });

    return next.handle(authenticatedRequest);
  }
}
