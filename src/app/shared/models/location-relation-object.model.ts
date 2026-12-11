import { ILocationRelation } from "./location-relation.model";

export interface ILocationRelationsObject {
    predecessor?: ILocationRelation[];
    successor?: ILocationRelation[];
    parent?: ILocationRelation[];
    children?: ILocationRelation[];
}