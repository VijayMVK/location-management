import { Observable } from 'rxjs';

export interface IConfigurationDataService {
    getCurrentSearch(): Observable<string>;
    setCurrentSearch(currentSearch: string): void;
}

