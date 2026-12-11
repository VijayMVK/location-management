import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'paxPageSelected',
    standalone: true
})
export class PaxPageSelectedPipe implements PipeTransform {

  transform(pageName: string, routerUrl: string): unknown {
    return routerUrl.includes(pageName);
  }

}
