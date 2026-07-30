export class Storage {
	public static APP_NAME = "PulseCheck";

	constructor() {}

	public static set(key, value) {
		localStorage[this.APP_NAME + "." + key] = typeof value !== "undefined" ? JSON.stringify(value) : value;
	}

	static get(key) {
		let value = localStorage[this.APP_NAME + "." + key];
		
		try {
			return JSON.parse(value);
		} catch(e) {
			return undefined;
		}
	}

	static remove(key) {
		if (localStorage[this.APP_NAME + "." + key]) {
			delete localStorage[this.APP_NAME + "." + key];
		}
	}

	static getUserStorage(user:string) {
		if (!user) {
			return;
		}

		return this.get(user) || {};
	}

	static setForUser(key, value, user:string) {
		if (!user) {
			return;
		}

		let userStorage = this.getUserStorage(user);
		userStorage[key] = typeof value !== "undefined" ? value : "";
		this.set(user, userStorage);
	}

	public static getForUser(key, user:string) {
		if (!user) {
			return;
		}

		let userStorage = this.getUserStorage(user);
		return userStorage[key];
	}

	static clear() {
		localStorage.clear();
	}
}