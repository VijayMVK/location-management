import { enableProdMode, APP_INITIALIZER, importProvidersFrom, ApplicationRef } from '@angular/core';
import { environment } from './environments/environment';
import { provideNgxWebstorage, withNgxWebstorageConfig, withLocalStorage, withSessionStorage } from 'ngx-webstorage';
import { MAT_DATE_LOCALE, DateAdapter, MAT_DATE_FORMATS, MatNativeDateModule } from '@angular/material/core';
import { DayjsDateAdapter, MAT_DAYJS_DATE_ADAPTER_OPTIONS } from 'app/core/components/dayjs-date-adapter/dayjs-date-adapter';
import { MATERIAL_DATE_FORMATS } from 'app/shared/constants/input.constants';
import { DatePipe } from '@angular/common';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { AuthExpiredInterceptor } from './app/core/interceptors/auth-expired.interceptor';
import { TokenInterceptor } from './app/core/interceptors/token.interceptor';
import { getAccountDetails } from './app/core/initialisers/location-management-initializer';
import { BrowserModule, bootstrapApplication } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter, RouterModule, withHashLocation } from '@angular/router';
import { locationManagementRoutes } from './app/location-management.route';
import { AppComponent } from './app/app.component';
import { registerIcons } from './font-awesome-icons';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';

if (environment.production) {
    enableProdMode();
}

bootstrapApplication(AppComponent, {
    providers: [
        provideRouter(locationManagementRoutes, withHashLocation()),
        provideNgLibraryConfig({
            theme: 'heat',              // Required - color theme
            inputVariant: 'outlined',        // Required - 'solid' or 'outlined'
            injectMaterialIcons: true,    // Optional - auto-inject Material Icons (default: true)
            dateFormat: MATERIAL_DATE_FORMATS.display.dateInput
        }),
        importProvidersFrom(BrowserModule, MatNativeDateModule, RouterModule.forChild(locationManagementRoutes)),
        provideNgxWebstorage(withNgxWebstorageConfig({ separator: ':', caseSensitive: true }), withLocalStorage(), withSessionStorage()),
        {
            provide: MAT_DATE_LOCALE,
            useValue: 'en-GB'
        },
        {
            provide: DateAdapter,
            useClass: DayjsDateAdapter,
        },
        { provide: MAT_DATE_FORMATS, useValue: MATERIAL_DATE_FORMATS },
        { provide: MAT_DAYJS_DATE_ADAPTER_OPTIONS, useValue: { useUtc: true } },
        DatePipe,
        {
            provide: HTTP_INTERCEPTORS,
            useClass: AuthExpiredInterceptor,
            multi: true
        },
        {
            provide: HTTP_INTERCEPTORS,
            useClass: TokenInterceptor,
            multi: true
        },
        {
            provide: APP_INITIALIZER,
            useFactory: getAccountDetails,
            multi: true
        },
        provideHttpClient(withInterceptorsFromDi()),
        provideAnimations()
    ]
})
    .then((ref: ApplicationRef) => registerIcons(ref))
    .catch(err => console.error(err));
