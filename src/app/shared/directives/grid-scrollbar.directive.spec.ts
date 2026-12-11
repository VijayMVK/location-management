import { GridScrollbarDirective } from './grid-scrollbar.directive';
import { Component, DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

@Component({
    template: `
    <div gridScrollbar horizontalClass="h-scroll" verticalClass="v-scroll">
      <div class="p-datatable-scrollable-body" #scrollableBody></div>
      <div class="p-datatable-scrollable-body-table" #scrollableTable></div>
    </div>
  `,
    standalone: true,
    imports: [GridScrollbarDirective]
})
class TestHostComponent { }

describe('GridScrollbarDirective', () => {
    let fixture: ComponentFixture<TestHostComponent>;
    let debugEl: DebugElement;
    let hostEl: HTMLElement;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [TestHostComponent, GridScrollbarDirective],
        });
        fixture = TestBed.createComponent(TestHostComponent);
        fixture.detectChanges();
        debugEl = fixture.debugElement.query(By.directive(GridScrollbarDirective));
        hostEl = debugEl.nativeElement;
    });

    function mockScrollSizes(bodyWidth: number, bodyClientWidth: number, tableHeight: number, bodyClientHeight: number) {
        const scrollableBody = hostEl.querySelector<HTMLElement>('.p-datatable-scrollable-body') ;
        const scrollableTable = hostEl.querySelector<HTMLElement>('.p-datatable-scrollable-body-table');
        Object.defineProperties(scrollableBody, {
            scrollWidth: { value: bodyWidth, configurable: true },
            clientWidth: { value: bodyClientWidth, configurable: true },
            clientHeight: { value: bodyClientHeight, configurable: true }
        });
        Object.defineProperties(scrollableTable, {
            clientHeight: { value: tableHeight, configurable: true }
        });
    }

    it('should add both scrollbar classes if scrollbars are present', () => {
        mockScrollSizes(500, 400, 600, 500);
        fixture.detectChanges();
        const directive = debugEl.injector.get(GridScrollbarDirective);
        directive.ngAfterViewInit();
        expect(hostEl.classList.contains('h-scroll')).toBe(true);
        expect(hostEl.classList.contains('v-scroll')).toBe(true);
    });

    it('should only add horizontal scrollbar class', () => {
        mockScrollSizes(500, 400, 400, 500); // No vertical
        fixture.detectChanges();
        const directive = debugEl.injector.get(GridScrollbarDirective);
        directive.ngAfterViewInit();
        expect(hostEl.classList.contains('h-scroll')).toBe(true);
        expect(hostEl.classList.contains('v-scroll')).toBe(false);
    });

    it('should only add vertical scrollbar class', () => {
        mockScrollSizes(400, 400, 600, 500); // No horizontal
        fixture.detectChanges();
        const directive = debugEl.injector.get(GridScrollbarDirective);
        directive.ngAfterViewInit();
        expect(hostEl.classList.contains('h-scroll')).toBe(false);
        expect(hostEl.classList.contains('v-scroll')).toBe(true);
    });

    it('should not add any scrollbar classes if no scrollbars are needed', () => {
        mockScrollSizes(400, 400, 400, 500); // No horizontal or vertical
        fixture.detectChanges();
        const directive = debugEl.injector.get(GridScrollbarDirective);
        directive.ngAfterViewInit();
        expect(hostEl.classList.contains('h-scroll')).toBe(false);
        expect(hostEl.classList.contains('v-scroll')).toBe(false);
    });
});
