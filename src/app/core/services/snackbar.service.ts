import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SnackbarService {
    messages: string[];

    constructor() {}

    setMessages(messages: string[]): void {
        this.messages = messages;
    }

    getMessages(): string[] {
        return this.messages;
    }
}