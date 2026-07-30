export class HashService {
	public static encrypt(mes: string, salt:string): string {
		return window.GibberishAES.enc(mes, salt);
	}

	public static decrypt(mes: string, salt: string): string {
		return window.GibberishAES.dec(mes, salt);
	}
}