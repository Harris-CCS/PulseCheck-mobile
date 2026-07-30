export class Auth {
    constructor(
        public userName: string,
        public isAuthenticated: boolean,
        public access_token: string,
        public refresh_token: string,
        public expires_in: number,
        public token_type: string,
        public timestamp: Date
    ) {}
}

export const initialAuth: Auth = {
	userName: '',
	isAuthenticated: false,
	access_token: "",
	refresh_token: "",
	expires_in: null,
	token_type: "",
	timestamp: null
};
