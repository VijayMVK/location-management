import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaginatorTableComponent } from './paginator-table.component';
import { input } from '@angular/core';

describe('PaginatorTableComponent', () => {
  let component: PaginatorTableComponent;
  let fixture: ComponentFixture<PaginatorTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginatorTableComponent]
    })
      .compileComponents();
    fixture = TestBed.createComponent(PaginatorTableComponent);

    TestBed.runInInjectionContext(() => {
      fixture.componentInstance.totalRecords = input(0);
      fixture.componentInstance.firstRecord = input(0);
      fixture.componentInstance.lastRecord = input(0);
      fixture.componentInstance.tableRowsLength = input(0);
    });

    component = fixture.componentInstance;
    fixture.detectChanges();

  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
