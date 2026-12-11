import { ICategory } from "./category.model";


export interface IUser {
    id?: number;
    login?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    oid?: string;
    activated?: boolean;
    companies?: string[];
    langKey?: string;
    authorities?: string[];
    categories?: ICategory[];
    createdBy?: string;
    createdDate?: Date;
    lastModifiedBy?: string;
    lastModifiedDate?: Date;
    password?: string;
    regions?: string[];
}

export class User implements IUser {
    constructor(
        public id?: number,
        public login?: string,
        public firstName?: string,
        public lastName?: string,
        public email?: string,
        public oid?: string,
        public activated?: boolean,
        public companies?: string[],
        public langKey?: string,
        public authorities?: string[],
        public categories?: ICategory[],
        public createdBy?: string,
        public createdDate?: Date,
        public lastModifiedBy?: string,
        public lastModifiedDate?: Date,
        public password?: string,
        public regions?: string[]
    ) {
        this.id = id ?? null;
        this.login = login ?? null;
        this.firstName = firstName ?? null;
        this.lastName = lastName ?? null;
        this.email = email ?? null;
        this.oid = oid ?? null;
        this.activated = activated ?? false;
        this.langKey = langKey ?? null;
        this.authorities = authorities ?? [];
        this.categories = categories ?? null;
        this.createdBy = createdBy ?? null;
        this.createdDate = createdDate ?? null;
        this.lastModifiedBy = lastModifiedBy ?? null;
        this.lastModifiedDate = lastModifiedDate ?? null;
        this.password = password ?? null;
        this.companies = companies ?? null;
        this.regions = regions ?? [];
    }
}
