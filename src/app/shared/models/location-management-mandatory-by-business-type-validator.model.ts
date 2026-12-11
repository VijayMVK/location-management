import { ValidatorFn } from "@angular/forms";
import { ILocationDetails } from "./location-details.model";

export interface LocationMandatoryByBusinessTypeValidatorModel {
    validator: ValidatorFn;
    setNewLocationDetails: (newLocationDetails: ILocationDetails) => void;
}