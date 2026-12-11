import { IOrganicGrowthGeneralInfo } from 'app/shared/models/organic-growth-general-info.model';
import { ILocationRelationsObject } from 'app/shared/models/location-relation-object.model';

export interface IOrganicGrowthRightPanelResponse {
    organicGrowthStageDTO: IOrganicGrowthGeneralInfo;
    locationRelations: ILocationRelationsObject;
}