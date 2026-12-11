import { TestBed } from '@angular/core/testing';

import { SelectionService } from './selection.service';

describe('SelectionService', () => {
  let service: SelectionService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SelectionService]
    });
    service = TestBed.inject(SelectionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should add to selectedIds when selecting item', () => {
    service.selectedIds = [1, 2, 3];

    service.selectItem({ checked: true, source: null }, 4, [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]);

    expect(service.selectedIds).toContain(4);
  });

  it('should remove from selectedIds when deselecting item', () => {
    service.selectedIds = [1, 2, 3, 4];

    service.selectItem({ checked: false, source: null }, 4, [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]);

    expect(service.selectedIds).not.toContain(4);
  });

  it('should select all on page', () => {
    service.selectAllOnPage({ checked: true, source: null }, [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]);

    service.selectedIds.forEach(el => {
      expect([1, 2, 3, 4]).toContain(el);
    });
  });

  it('should select all on page by specific id', () => {
    service.selectAllOnPage({ checked: true, source: null }, [{ id:1, specificId: 5 }, { id:2, specificId: 6 }, { id:3, specificId: 7 }, { id:4, specificId: 8 }] as any[], 'specificId');

    service.selectedIds.forEach(el => {
      expect([5, 6, 7, 8]).toContain(el);
    });
  });

  it('should deselect all on page', () => {
    service.selectedIds = [1, 2, 3, 4];

    service.selectAllOnPage({ checked: false, source: null }, [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]);

    service.selectedIds.forEach(el => {
      expect([1, 2, 3, 4]).not.toContain(el);
    });
  });

  it('should deselect all on page by specific id', () => {
    service.selectedIds = [1, 2, 3, 4];

    service.selectAllOnPage({ checked: false, source: null }, [{ id:1, specificId: 5 }, { id:2, specificId: 6 }, { id:3, specificId: 7 }, { id:4, specificId: 8 }] as any[], 'specificId');

    service.selectedIds.forEach(el => {
      expect([5, 6, 7, 8]).not.toContain(el);
    });
  });
});
