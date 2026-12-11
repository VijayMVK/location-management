import { Injectable, inject } from '@angular/core';
import { SessionStorageService } from 'ngx-webstorage';

@Injectable({ providedIn: 'root' })
export class StateStorageService {
    private readonly $sessionStorage = inject(SessionStorageService);


    getPreviousState() {
        return this.$sessionStorage.retrieve('previousState');
    }

    resetPreviousState() {
        this.$sessionStorage.clear('previousState');
    }

    storePreviousState(previousStateName, previousStateParams) {
        const previousState = { name: previousStateName, params: previousStateParams };
        this.$sessionStorage.store('previousState', previousState);
    }

    getDestinationState() {
        return this.$sessionStorage.retrieve('destinationState');
    }

    storeUrl(url: string) {
        this.$sessionStorage.store('previousUrl', url);
    }

    getUrl() {
        return this.$sessionStorage.retrieve('previousUrl');
    }

    storeAppMode(mode): any {
        this.$sessionStorage.store('appMode', mode);
    }

    storeDestinationState(destinationState, destinationStateParams, fromState) {
        const destinationInfo = {
            destination: {
                name: destinationState.name,
                data: destinationState.data
            },
            params: destinationStateParams,
            from: {
                name: fromState.name
            }
        };
        this.$sessionStorage.store('destinationState', destinationInfo);
    }

    storeLayoutState(url: string, state?) {
        const layoutState = { url, state };
        this.$sessionStorage.store('layoutState', layoutState);
    }

    getLayoutState() {
        return this.$sessionStorage.retrieve('layoutState');
    }

    resetLayoutState() {
        this.$sessionStorage.clear('layoutState');
    }
}
