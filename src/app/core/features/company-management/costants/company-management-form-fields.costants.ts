import { CompanyFormSection } from 'app/shared/models/form-section.model';
import { COMPANY_GENERAL_INFORMATION_SECTION } from './company-management-form-sections/company-general-information-section';
import { COMPANY_ADDRESS_ORGANIZATION_SECTION } from './company-management-form-sections/company-address-organization-section';

export const COMPANY_MANAGEMENT_ADD_EDIT_FORM_SECTIONS: CompanyFormSection[] = [
    COMPANY_GENERAL_INFORMATION_SECTION,
    COMPANY_ADDRESS_ORGANIZATION_SECTION
];
