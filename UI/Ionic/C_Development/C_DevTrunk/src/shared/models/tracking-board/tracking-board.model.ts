import { Storage } from "../../utils/storage";

export class BoardFilters {
    constructor(
        public assigneeFilterCode: string,
        public area: {},
        public dispoFilter: string,
        public additionalFilters: {
            order: string,
            sort: string,
            display: string
        }
    ) {}
}

export const initialFilters: BoardFilters = Storage.get("boardFilters") || {
    assigneeFilterCode: "pA",
    area: {},
    dispoFilter: 'All',
    additionalFilters: {
        order: "",
        sort: "LOSMins",
        display: ""
    }
};
