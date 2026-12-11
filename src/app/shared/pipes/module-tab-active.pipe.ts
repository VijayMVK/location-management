import { Pipe, PipeTransform, inject } from '@angular/core';
import { Router } from '@angular/router';

@Pipe({
    name: 'moduleTabActive',
    standalone: true,
    pure: false
})
export class ModuleTabActivePipe implements PipeTransform {
    private readonly router = inject(Router);

    transform(path?: string | null): boolean {
        const basePath = this.getBasePath(path);
        if (!basePath) {
            return false;
        }
        const url = this.router.url;
        return url === basePath || url.startsWith(`${basePath}/`);
    }

    private getBasePath(path?: string | null): string | null {
        if (!path) {
            return null;
        }
        const parts = path.split('/').filter(Boolean);
        if (!parts.length) {
            return null;
        }
        return `/${parts[0]}`;
    }
}

