import { Component, input } from '@angular/core';

@Component({
  selector: 'app-paginator-table',
  standalone: true,
  imports: [],
  templateUrl: './paginator-table.component.html',
  styleUrl: './paginator-table.component.scss'
})
export class PaginatorTableComponent {
  tableRowsLength = input.required<number>();
  firstRecord = input.required<number>();
  lastRecord = input.required<number>();
  totalRecords = input.required<number>();
}
