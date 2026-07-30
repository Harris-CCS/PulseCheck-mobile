import { Storage } from "../../utils/storage";

export class Site {
    constructor(
        public Id: number,
        public Name: string,
        public Status: {
            Code: string,
            Description: string|null,
            Style: string|null
        },
        public Timeout: number,
        public Refresh: number,
        public UserInfo: any,
        public Departments: any[]
    ) {}
}

export const initialSite: Site = {
    Id: Storage.get("site"),
    Name: null,
    Status: {
        Code: null,
        Description: null,
        Style: null
    },
    Timeout: null,
    Refresh: null,
    Departments: [],
    UserInfo: null
};
