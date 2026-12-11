import { ICategory } from "./category.model";

export class Account {
    constructor(
        public activated?: boolean,
        public authorities?: string[],
        public companies?: string[],
        public categories?: ICategory[],
        public email?: string,
        public firstName?: string,
        public langKey?: string,
        public lastName?: string,
        public login?: string,
        public imageUrl?: string,
        public type?: string[]
    ) {}
}
