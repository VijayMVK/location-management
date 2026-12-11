import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import {firstValueFrom, Observable, Subject} from 'rxjs';

import {environment} from 'src/environments/environment';
import { Account } from 'app/shared/models/account.model';
import { IToken } from 'app/shared/models/token-response.model';

@Injectable({ providedIn: 'root' })
export class AccountService {
    private readonly http = inject(HttpClient);

    private token: string;
    private userIdentity: Account;
    private authenticated = false;
    private readonly authenticationState = new Subject<any>();

    getToken(): string {
        return this.token;
    }

    setToken(token: string): void {
        this.token = token;
    }

    getUserToken(): Observable<IToken> {
        return this.http.get<IToken>(environment.MD_BE_URL + 'api/user-details-token', { withCredentials: true });
    }

    fetch(): Observable<HttpResponse<Account>> {
        return this.http.get<Account>(environment.serverApiUrl + 'api/sm/account', { observe: 'response' });
    }

    hasAuthority(authority: string): boolean {
        if (!this.authenticated || !this.userIdentity?.authorities) {
            return false;
        }
        return this.userIdentity?.authorities?.includes(authority);
    }

    hasRole(role: string): boolean {
        return this.hasAuthority(role);
    }

    hasAnyAuthority(authorities: string[]): boolean {
        if (!this.authenticated || !this.userIdentity?.authorities) {
            return false;
        }

        for (const authority of authorities) {
            if (this.userIdentity?.authorities?.includes(authority)) {
                return true;
            }
        }

        return false;
    }

    hasEveryAuthority(authorities: string[]): boolean {
        if (!this.authenticated || !this.userIdentity?.authorities) {
            return false;
        }

        for (const authority of authorities) {
            if (!this.userIdentity?.authorities?.includes(authority)) {
                return false;
            }
        }

        return true;
    }

    identity(): Promise<any> {

        if (this.userIdentity) {
            return Promise.resolve(this.userIdentity);
        }

        return firstValueFrom(this.fetch())
            .then(response => {
                const account = response.body;
                if (account) {
                    this.userIdentity = account;
                    this.authenticated = true;
                } else {
                    this.userIdentity = null;
                    this.authenticated = false;
                }
                this.authenticationState.next(this.userIdentity);
                return this.userIdentity;
            })
            .catch(err => {
                this.userIdentity = null;
                this.authenticated = false;
                this.authenticationState.next(this.userIdentity);
                return null;
            });
    }
}
