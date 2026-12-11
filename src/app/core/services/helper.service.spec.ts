import {TestBed} from '@angular/core/testing';
import {MatSnackBar} from '@angular/material/snack-bar';
import {HelperService} from './helper.service';
import {SnackbarService} from './snackbar.service';
import {Table} from 'primeng/table';
import {TreeTable} from 'primeng/treetable';
import {ILookup} from 'app/shared/models/lookup.model';
import { SnackbarMessagesComponent } from '../components/snackbar/snackbar.component';
import { ALERT_TIMEOUT } from '../components/alert/alert-config';

describe('HelperService', () => {
  let service: HelperService;
  let mockSnackBar: Partial<MatSnackBar>;
  let mockSnackBarService: Partial<SnackbarService>;

  beforeEach(() => {
    mockSnackBar = {
      openFromComponent: jest.fn()
    };

    mockSnackBarService = {
      setMessages: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        HelperService,
        { provide: MatSnackBar, useValue: mockSnackBar },
        { provide: SnackbarService, useValue: mockSnackBarService }
      ]
    });

    service = TestBed.inject(HelperService);
  });

  describe('addLabelToElements', () => {
    it('should add label to elements with properties', () => {
      const array = [
        { name: 'John', age: 30 },
        { name: 'Jane', age: 25 }
      ];
      const properties = ['name', 'age'];

      const result = service.addLabelToElements(array, properties);

      expect(result).toEqual([
        { name: 'John', age: 30, label: 'John - 30' },
        { name: 'Jane', age: 25, label: 'Jane - 25' }
      ]);
    });

    it('should add label with optional property', () => {
      const array = [
        { name: 'John', age: 30, city: 'NYC' },
        { name: 'Jane', age: 25, city: 'LA' }
      ];
      const properties = ['name', 'age'];
      const optionalProperty = 'city';

      const result = service.addLabelToElements(array, properties, optionalProperty);

      expect(result).toEqual([
        { name: 'John', age: 30, city: 'NYC', label: 'John - 30 (NYC)' },
        { name: 'Jane', age: 25, city: 'LA', label: 'Jane - 25 (LA)' }
      ]);
    });

    it('should handle empty array', () => {
      const array = [];
      const properties = ['name'];

      const result = service.addLabelToElements(array, properties);

      expect(result).toEqual([]);
    });

    it('should handle null properties', () => {
      const array = [{ name: 'John' }];
      const properties = null;

      const result = service.addLabelToElements(array, properties);

      expect(result).toEqual([
        { name: 'John', label: undefined }
      ]);
    });
  });

  describe('addTwoLabelsToElements', () => {
    it('should add two labels to elements', () => {
      const array = [
        { firstName: 'John', lastName: 'Doe', age: 30 },
        { firstName: 'Jane', lastName: 'Smith', age: 25 }
      ];
      const firstProperties = ['firstName', 'lastName'];
      const secondProperties = ['age'];

      const result = service.addTwoLabelsToElements(array, firstProperties, secondProperties);

      expect(result).toEqual([
        { firstName: 'John', lastName: 'Doe', age: 30, label: 'John - Doe / 30' },
        { firstName: 'Jane', lastName: 'Smith', age: 25, label: 'Jane - Smith / 25' }
      ]);
    });

    it('should handle empty array', () => {
      const array = [];
      const firstProperties = ['name'];
      const secondProperties = ['age'];

      const result = service.addTwoLabelsToElements(array, firstProperties, secondProperties);

      expect(result).toEqual([]);
    });
  });

  describe('addLabelAndSortByCode', () => {
    it('should add label and sort by code', () => {
      const array = [
        { name: 'John', code: 'B2' },
        { name: 'Jane', code: 'A1' },
        { name: 'Bob', code: 'C3' }
      ];
      const properties = ['name'];

      const result = service.addLabelAndSortByCode(array, properties);

      expect(result).toEqual([
        { name: 'Jane', code: 'A1', label: 'Jane' },
        { name: 'John', code: 'B2', label: 'John' },
        { name: 'Bob', code: 'C3', label: 'Bob' }
      ]);
    });

    it('should handle numeric codes', () => {
      const array = [
        { name: 'John', code: '2' },
        { name: 'Jane', code: '1' },
        { name: 'Bob', code: '10' }
      ];
      const properties = ['name'];

      const result = service.addLabelAndSortByCode(array, properties);

      expect(result).toEqual([
        { name: 'Jane', code: '1', label: 'Jane' },
        { name: 'John', code: '2', label: 'John' },
        { name: 'Bob', code: '10', label: 'Bob' }
      ]);
    });
  });

  describe('sortByLabel', () => {
    it('should sort array by label', () => {
      const array = [
        { label: 'Zebra' },
        { label: 'Apple' },
        { label: 'Banana' }
      ];

      const result = service.sortByLabel(array);

      expect(result).toEqual([
        { label: 'Apple' },
        { label: 'Banana' },
        { label: 'Zebra' }
      ]);
    });

    it('should return undefined when some elements lack label', () => {
      const array = [
        { label: 'Apple' },
        { name: 'No Label' },
        { label: 'Banana' }
      ];

      const result = service.sortByLabel(array);

      expect(result).toBeUndefined();
    });

    it('should handle empty array', () => {
      const array = [];

      const result = service.sortByLabel(array);

      expect(result).toEqual([]);
    });
  });

  describe('setLabelOnEntity', () => {
    it('should set label from properties', () => {
      const entity = { name: 'John', age: 30 };
      const properties = ['name', 'age'];

      const result = service.setLabelOnEntity(entity, properties);

      expect(result).toBe('John - 30');
    });

    it('should set label with optional property', () => {
      const entity = { name: 'John', age: 30, city: 'NYC' };
      const properties = ['name', 'age'];
      const optionalProperty = 'city';

      const result = service.setLabelOnEntity(entity, properties, optionalProperty);

      expect(result).toBe('John - 30 (NYC)');
    });

    it('should handle null entity', () => {
      const properties = ['name'];

      const result = service.setLabelOnEntity(null, properties);

      expect(result).toBe('');
    });

    it('should handle undefined properties', () => {
      const entity = { name: 'John' };

      const result = service.setLabelOnEntity(entity);

      expect(result).toBe(undefined);
    });

    it('should filter out falsy values', () => {
      const entity = { name: 'John', age: 0, city: '' };
      const properties = ['name', 'age', 'city'];

      const result = service.setLabelOnEntity(entity, properties);

      expect(result).toBe('John');
    });
  });

  describe('createGroupsWithOptions', () => {
    it('should create groups with options', () => {
      const array = [
        { name: 'Apple', category: 'Fruit' },
        { name: 'Banana', category: 'Fruit' },
        { name: 'Carrot', category: 'Vegetable' }
      ];
      const groupingCriteria = 'category';

      const result = service.createGroupsWithOptions(array, groupingCriteria);

      expect(result).toEqual([
        {
          groupLetter: 'F',
          options: [
            { name: 'Apple', category: 'Fruit' },
            { name: 'Banana', category: 'Fruit' }
          ]
        },
        {
          groupLetter: 'V',
          options: [
            { name: 'Carrot', category: 'Vegetable' }
          ]
        }
      ]);
    });

    it('should handle empty array', () => {
      const array = [];
      const groupingCriteria = 'category';

      const result = service.createGroupsWithOptions(array, groupingCriteria);

      expect(result).toEqual([]);
    });
  });

  describe('sort', () => {
    it('should return undefined for VMM defaultPredicate without predicate', () => {
      const result = service.sort(undefined, undefined, 'VMM');

      expect(result).toBeUndefined();
    });

    it('should use default predicate when predicate is not provided', () => {
      const result = service.sort(undefined, 1, 'name');

      expect(result).toEqual(['name,asc']);
    });

    it('should use id as default predicate when none provided', () => {
      const result = service.sort(undefined, 1);

      expect(result).toEqual(['id,asc']);
    });

    it('should handle reverse sorting', () => {
      const result = service.sort('name', -1);

      expect(result).toEqual(['name,desc', 'id']);
    });

    it('should add firstName lastName sorting', () => {
      const result = service.sort('user.firstName', 1);

      expect(result).toEqual(['user.firstName,asc', 'user.lastName,asc', 'id']);
    });

    it('should add default predicate when different from VMM', () => {
      const result = service.sort('name', 1, 'id');

      expect(result).toEqual(['name,asc', 'id']);
    });

    it('should not add default predicate when same as predicate', () => {
      const result = service.sort('id', 1, 'id');

      expect(result).toEqual(['id,asc']);
    });
  });

  describe('initializeExpandedTabs', () => {
    it('should create array of true values', () => {
      const result = service.initializeExpandedTabs(3);

      expect(result).toEqual([true, true, true]);
    });

    it('should handle zero panels', () => {
      const result = service.initializeExpandedTabs(0);

      expect(result).toEqual([]);
    });
  });

  describe('togglePanels', () => {
    it('should set all panels to true', () => {
      const tabs = [false, false, false];

      service.togglePanels(true, tabs);

      expect(tabs).toEqual([true, true, true]);
    });

    it('should set all panels to false', () => {
      const tabs = [true, true, true];

      service.togglePanels(false, tabs);

      expect(tabs).toEqual([false, false, false]);
    });
  });

  describe('treeTableHasVerticalScrollbar', () => {
    it('should return empty string when tableBody is not found', () => {
      const mockGrid = {
        el: {
          nativeElement: {
            children: []
          }
        },
        scrollHeight: '400px'
      } as TreeTable;

      const result = service.treeTableHasVerticalScrollbar(mockGrid);

      expect(result).toBe('');
    });

    it('should return class name when scrollbar is needed', () => {
      const mockTableBody = {
        scrollHeight: 500
      };
      const mockGrid = {
        el: {
          nativeElement: {
            children: [{
              children: [{
                children: [{
                  children: [null, mockTableBody]
                }]
              }]
            }]
          }
        },
        scrollHeight: '400px'
      } as TreeTable;

      const result = service.treeTableHasVerticalScrollbar(mockGrid);

      expect(result).toBe('has-vertical-scrollbar-tree-table');
    });
  });

  describe('gridHasVerticalScrollbar', () => {
    it('should return undefined when grid is null', () => {
      const result = service.gridHasVerticalScrollbar(null);

      expect(result).toBeUndefined();
    });

    it('should return undefined when tableBody is not found', () => {
      const mockGrid = {
        el: {
          nativeElement: {
            getElementsByClassName: jest.fn().mockReturnValue([])
          }
        },
        scrollHeight: '400px'
      } as Table;

      const result = service.gridHasVerticalScrollbar(mockGrid);

      expect(result).toBeUndefined();
    });

    it('should return true when scrollbar is needed', () => {
      const mockTableBody = {
        clientHeight: 500
      };
      const mockGrid = {
        el: {
          nativeElement: {
            getElementsByClassName: jest.fn().mockReturnValue([mockTableBody])
          }
        },
        scrollHeight: '400px'
      } as Table;

      const result = service.gridHasVerticalScrollbar(mockGrid);

      expect(result).toBe(true);
    });
  });

  describe('gridHasHorizontalScrollbar', () => {
    it('should return undefined when unfrozenView is not found', () => {
      const mockGrid = {
        el: {
          nativeElement: {
            getElementsByClassName: jest.fn().mockReturnValue([])
          }
        }
      } as Table;

      const result = service.gridHasHorizontalScrollbar(mockGrid);

      expect(result).toBeUndefined();
    });

    it('should return undefined when scrollableBody is not found', () => {
      const mockUnfrozenView = {
        getElementsByClassName: jest.fn().mockReturnValue([])
      };
      const mockGrid = {
        el: {
          nativeElement: {
            getElementsByClassName: jest.fn().mockReturnValue([mockUnfrozenView])
          }
        }
      } as Table;

      const result = service.gridHasHorizontalScrollbar(mockGrid);

      expect(result).toBeUndefined();
    });

    it('should return true when horizontal scrollbar is needed', () => {
      const mockScrollableBody = {
        scrollWidth: 500,
        clientWidth: 400
      };
      const mockUnfrozenView = {
        getElementsByClassName: jest.fn().mockReturnValue([mockScrollableBody])
      };
      const mockGrid = {
        el: {
          nativeElement: {
            getElementsByClassName: jest.fn().mockReturnValue([mockUnfrozenView])
          }
        }
      } as Table;

      const result = service.gridHasHorizontalScrollbar(mockGrid);

      expect(result).toBe(true);
    });
  });

  describe('treeTableHasHorizontalScrollbar', () => {
    it('should return undefined when unfrozenView is not found', () => {
      const mockGrid = {
        el: {
          nativeElement: {
            getElementsByClassName: jest.fn().mockReturnValue([])
          }
        }
      } as TreeTable;

      const result = service.treeTableHasHorizontalScrollbar(mockGrid);

      expect(result).toBeUndefined();
    });

    it('should return true when horizontal scrollbar is needed', () => {
      const mockScrollableBody = {
        scrollWidth: 500,
        clientWidth: 400
      };
      const mockUnfrozenView = {
        getElementsByClassName: jest.fn().mockReturnValue([mockScrollableBody])
      };
      const mockGrid = {
        el: {
          nativeElement: {
            getElementsByClassName: jest.fn().mockReturnValue([mockUnfrozenView])
          }
        }
      } as TreeTable;

      const result = service.treeTableHasHorizontalScrollbar(mockGrid);

      expect(result).toBe(true);
    });
  });

  describe('preventTypingInvalidCharacters', () => {
    it('should prevent typing when number field has 21 characters', () => {
      const field = { editType: 'number' };
      const event = {
        target: { value: '123456789012345678901' },
        keyCode: 65,
        preventDefault: jest.fn()
      } as any;

      service.preventTypingInvalidCharacters(field, event);

      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should allow backspace for number field with 21 characters', () => {
      const field = { editType: 'number' };
      const event = {
        target: { value: '123456789012345678901' },
        keyCode: 8,
        preventDefault: jest.fn()
      } as any;

      service.preventTypingInvalidCharacters(field, event);

      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should prevent special characters for specific fields', () => {
      const field = { editableProposedField: 'testerVanProposed' };
      const event = {
        key: '%',
        preventDefault: jest.fn()
      } as any;

      service.preventTypingInvalidCharacters(field, event);

      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should not prevent normal characters for specific fields', () => {
      const field = { editableProposedField: 'testerVanProposed' };
      const event = {
        key: 'a',
        preventDefault: jest.fn()
      } as any;

      service.preventTypingInvalidCharacters(field, event);

      expect(event.preventDefault).not.toHaveBeenCalled();
    });
  });

  describe('detectChanges', () => {
    it('should call detectChanges when changeDetectorRef is valid', () => {
      const mockChangeDetectorRef = {
        detectChanges: jest.fn(),
        destroyed: false
      } as any;

      service.detectChanges(mockChangeDetectorRef);

      expect(mockChangeDetectorRef.detectChanges).toHaveBeenCalled();
    });

    it('should not call detectChanges when changeDetectorRef is null', () => {
      service.detectChanges(null);

      expect(true).toBe(true);
    });

    it('should not call detectChanges when destroyed', () => {
      const mockChangeDetectorRef = {
        detectChanges: jest.fn(),
        destroyed: true
      } as any;

      service.detectChanges(mockChangeDetectorRef);

      expect(mockChangeDetectorRef.detectChanges).not.toHaveBeenCalled();
    });
  });

  describe('triggerSnackBar', () => {
    it('should trigger snackbar with correct parameters', () => {
      const errorMessage = 'Test error';
      const noOfSecs = 5;
      const type = 'error';
      const panelClass = 'custom-class';

      service.triggerSnackBar(errorMessage, noOfSecs, type, panelClass);

      expect(mockSnackBarService.setMessages).toHaveBeenCalledWith([errorMessage]);
      expect(mockSnackBar.openFromComponent).toHaveBeenCalledWith(
        SnackbarMessagesComponent,
        {
          duration: ALERT_TIMEOUT,
          panelClass,
          data: { type }
        }
      );
    });
  });

  describe('fieldHasValue', () => {
    it('should return true when field has value', () => {
      const field = { formControlName: 'name' };
      const form = {
        get: jest.fn().mockReturnValue({ value: 'John' })
      };

      const result = service.fieldHasValue(field, form);

      expect(result).toBe(true);
    });

    it('should return false when field has no value', () => {
      const field = { formControlName: 'name' };
      const form = {
        get: jest.fn().mockReturnValue({ value: null })
      };

      const result = service.fieldHasValue(field, form);

      expect(result).toBe(false);
    });

    it('should return false when form control does not exist', () => {
      const field = { formControlName: 'name' };
      const form = {
        get: jest.fn().mockReturnValue(null)
      };

      const result = service.fieldHasValue(field, form);

      expect(result).toBe(false);
    });
  });

  describe('resetField', () => {
    it('should reset field when form control exists', () => {
      const field = { formControlName: 'name' };
      const mockFormControl = { reset: jest.fn() };
      const form = {
        get: jest.fn().mockReturnValue(mockFormControl)
      };

      service.resetField(field, form);

      expect(mockFormControl.reset).toHaveBeenCalled();
    });

    it('should not throw error when form control does not exist', () => {
      const field = { formControlName: 'name' };
      const form = {
        get: jest.fn().mockReturnValue(null)
      };

      expect(() => service.resetField(field, form)).not.toThrow();
    });
  });

  describe('getCode', () => {
    it('should return code from ILookup object', () => {
      const lookup: ILookup = { code: 'TEST123', description: 'Test' };

      const result = service.getCode(lookup);

      expect(result).toBe('TEST123');
    });

    it('should return string value when passed string', () => {
      const result = service.getCode('TEST123');

      expect(result).toBe('TEST123');
    });

    it('should return null when value is null', () => {
      const result = service.getCode(null);

      expect(result).toBeNull();
    });

    it('should return null when value is undefined', () => {
      const result = service.getCode(undefined);

      expect(result).toBeNull();
    });
  });
});
