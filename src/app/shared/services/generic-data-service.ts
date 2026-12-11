import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

type GenericTableData = { exportParams: any; gridHasRows: boolean };
type GenericDataChannels = {
    currentSearch: string;
    currentKpiStatusList: string[];
    tableData: GenericTableData;
    tableRowsRefresh: string | void;
};

@Injectable({
    providedIn: 'root'
})
export class GenericDataService {
    private readonly channels: { [channelKey in keyof GenericDataChannels]: Subject<GenericDataChannels[channelKey]> } = {
        currentSearch: new Subject<string>(),
        currentKpiStatusList: new Subject<string[]>(),
        tableData: new Subject<GenericTableData>(),
        tableRowsRefresh: new Subject<string | void>()
    };

    private asObservable<channelKey extends keyof GenericDataChannels>(key: channelKey): Observable<GenericDataChannels[channelKey]> {
        return this.channels[key].asObservable();
    }

    private publish<channelKey extends keyof GenericDataChannels>(key: channelKey, payload: GenericDataChannels[channelKey]): void {
        this.channels[key].next(payload);
    }

    getCurrentSearch(): Observable<string> {
        return this.asObservable('currentSearch');
    }

    setCurrentSearch(currentSearch: string): void {
        this.publish('currentSearch', currentSearch);
    }

    getCurrentKpiStatusList(): Observable<string[]> {
        return this.asObservable('currentKpiStatusList');
    }

    setCurrentKpiStatusList(currentKpiStatusList: string[]): void {
        this.publish('currentKpiStatusList', currentKpiStatusList);
    }

    getTableData(): Observable<any> {
        return this.asObservable('tableData');
    }

    setTableData(tableData: any): void {
        this.publish('tableData', tableData);
    }

    getTableRowsRefresh(): Observable<string | void> {
        return this.asObservable('tableRowsRefresh');
    }

    setTableRowsRefresh(successMessage?: string): void {
        this.publish('tableRowsRefresh', successMessage);
    }
}
