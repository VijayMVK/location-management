import { Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { ReasonDirection } from 'app/shared/enums/organic-growth-reason-direction.enum';
import { IReason } from 'app/shared/models/organic-growth-general-info.model';
import { OrganicGrowthReasonsListComponent } from '../organic-growth-reasons-list/organic-growth-reasons-list.component';

interface OrganicGrowthReasonsDialogData {
  reasons: IReason[];
}

@Component({
  selector: 'app-organic-growth-reasons-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, FontAwesomeModule, OrganicGrowthReasonsListComponent],
  templateUrl: './organic-growth-reasons-dialog.component.html',
  styleUrls: ['./organic-growth-reasons-dialog.component.scss']
})
export class OrganicGrowthReasonsDialogComponent implements OnInit{
  groupReasons: IReason[];
  countryReasons: IReason[];
  reasonDirection = ReasonDirection;

  private readonly data = inject<OrganicGrowthReasonsDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef: MatDialogRef<OrganicGrowthReasonsDialogComponent> = inject(MatDialogRef);

  ngOnInit(): void {
    const reasons = this.data?.reasons ?? [];
    this.groupReasons = this.filterReasonsByDirection(reasons, ReasonDirection.GROUP);
    this.countryReasons = this.filterReasonsByDirection(reasons, ReasonDirection.COUNTRY);
  }

  private filterReasonsByDirection(allReasons: IReason[], direction: ReasonDirection): IReason[] {
    return allReasons.filter(reason => reason.direction === direction);
  }

  emitReason(reason: IReason): void {
    this.dialogRef.close(reason);
  }
}
