import { IReason } from 'app/shared/models/organic-growth-general-info.model';
import { ReasonDirection } from 'app/shared/enums/organic-growth-reason-direction.enum';

export const REASONS: IReason[] = [
    {
      id: 1,
      adjustmentReasonCode: "NCY",
      adjustmentReasonDescription: "New Current Year",
      direction: ReasonDirection.COUNTRY
    }, {
      id: 2,
      adjustmentReasonCode: "NLY",
      adjustmentReasonDescription: "New Last Year",
      direction: ReasonDirection.GROUP
    }, {
      id: 3,
      adjustmentReasonCode: "DCY",
      adjustmentReasonDescription: "Discontinued Current Year",
      direction: ReasonDirection.COUNTRY
    }, {
      id: 4,
      adjustmentReasonCode: "DLY",
      adjustmentReasonDescription: "Discontinued Last Year",
      direction: ReasonDirection.GROUP

    }, {
      id: 5,
      adjustmentReasonCode: "RCY",
      adjustmentReasonDescription: "Refurbishment Current Year",
      direction: ReasonDirection.COUNTRY

    }, {
      id: 6,
      adjustmentReasonCode: "RLY",
      adjustmentReasonDescription: "Refurbishment Last Year",
      direction: ReasonDirection.GROUP
    }
  ];