import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'removeSpaces',
    pure: true,
    standalone: true
})
export class RemoveSpacesPipe implements PipeTransform {
    transform(value: string): string {
        if (!value) {
            return '';
        }
        const lowerCased = value.charAt(0)?.toLowerCase() + value?.slice(1);
        const withoutSpaces = lowerCased.split(' ').join('');
        return withoutSpaces;
    }
}
