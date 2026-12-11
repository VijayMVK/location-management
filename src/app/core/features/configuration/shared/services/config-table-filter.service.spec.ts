import { Table } from 'primeng/table';
import { ConfigTableFilterService } from './config-table-filter.service';

describe('ConfigTableFilterService', () => {
    let service: ConfigTableFilterService;
    let table: Table;

    beforeEach(() => {
        service = new ConfigTableFilterService();
        table = { filter: jest.fn() } as any;
    });

    it('should call table.filter with provided params', () => {
        const column = { filterField: 'name' };
        service.filter(table, 'abc', column, 'contains');

        expect(table.filter).toHaveBeenCalledWith('abc', 'name', 'contains');
    });

    it('should noop safely when table is undefined', () => {
        const column = { filterField: 'name' };
        expect(() => service.filter(undefined, 'abc', column, 'contains')).not.toThrow();
    });
});

