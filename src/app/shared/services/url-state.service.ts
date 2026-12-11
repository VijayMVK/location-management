import { inject, Injectable } from '@angular/core';
import { Location } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class UrlStateService {
  private readonly location: Location = inject(Location);

  updateNewToEditUrl(entityId: number): void {
    let url = this.location.path();
    if (url.includes('/new')) {
      url = url.replace('/new', `/edit/${entityId}`);
      this.location.replaceState(url);
    }
  }
}
