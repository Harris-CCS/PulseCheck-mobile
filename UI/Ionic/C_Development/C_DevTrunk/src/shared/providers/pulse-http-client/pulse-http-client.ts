import {Injectable} from '@angular/core';
import {Http, Headers, RequestOptions} from '@angular/http';
import {HTTP} from '@ionic-native/http';
import {Observable} from 'rxjs/Observable';
import {Subject} from 'rxjs/Rx';
import {AlertController} from 'ionic-angular';
import {Storage} from "../../utils/storage";
import {ServerConfigurationService} from '../../services/server-configuration-service';
import {Store} from '@ngrx/store';
import * as AuthActions from '../../models/auth/auth.actions';
import {AppState} from '../../models/app.state';
import {GlobalVars} from '../../utils/globals';

@Injectable()
export class PulseHttpClientProvider {
	static RequestType = {GET: "GET", POST: "POST", DELETE: "DELETE"};
	loading = new Subject();
	private _baseUrl: string = "/api";
	private _requestOptions: RequestOptions;
	private errorAlert;

	private _handleSuccess = (result, index: number) => {
		this.setIdle();

		if (!this.globals.getGlobal('isMobile')) {
			// console.error(result && result._body && JSON.stringify(result.json()));
			return (result && result._body) ? result.json() : {};
		} else {
			// console.error(result && result.data && JSON.parse(result.data));
			return (result && result.data) ? JSON.parse(result.data) : {};
		}
	}

	private _handleError = (error, url, logout?) => {
		let _error = this._parseError(error) || this.globals.getLabel('serverError');
		console.error("HTTP returned error: ", error);

		this.setIdle();

		if (!this.errorAlert) {
			let title = this.globals.getLabel('error');
			let okButton = logout ? {
				text: this.globals.getLabel('ok'),
				handler: data => {
					this.cleanAuth();
				}
			} : this.globals.getLabel('ok')

			this.errorAlert = this.showAlert({
				title: title,
				subTitle: _error,
				buttons: [okButton, {
					text: this.globals.getLabel('details'),
					handler: data => {
						this.showAlert({
							title: this.globals.getLabel('errDetails'),
							cssClass: 'server-error',
							subTitle: '<hr>' + _error,
							message: '<hr>' + (error.url || url) + '<hr>' + (error.statusText ?  (error.statusText + ' - ') : '') + error.status,
							buttons: [okButton]
						})
					}
				}]
			});

			this.errorAlert.onDidDismiss(res => {
				this.errorAlert = undefined;
			});
		}

		return error;
	};

	constructor(private httpWeb: Http,
				private httpNative: HTTP,
				private alertCtrl: AlertController,
				private serverConf: ServerConfigurationService,
				private store: Store<AppState>,
				private globals: GlobalVars) {

		// get the current server URL
		// register for subsequent changes
		this._baseUrl = serverConf.get();
		this._requestOptions = new RequestOptions({
			headers: new Headers({'Content-Type': 'application/json'})
		});
		this.httpNative.setHeader('Content-Type', 'application/json');
		this.serverConf.check().subscribe(data => {
			console.warn("server URL changed");
			this._baseUrl = serverConf.get();
		});

		this.setIdle();
	}

	request(type: string, url: string, body?: any, skipErrorHandle?: boolean) {
		let observableRes: Observable<Response>;
		this.setBusy();

		observableRes = this._request(type, encodeURI(url), body);
		
		if (observableRes) {
			return observableRes
				.map(this._handleSuccess)
				.retryWhen(error => error.scan((errorCount: number, err: any) => {
					if (errorCount == 3 || (err && (err.status == 401 || err.status == 0))) {
						throw err;
					}

					errorCount++;
					return errorCount;
				}, 0).delay(2000)).catch(error => {
					if (error.status == 401) {
						//"Unauthorised, need to refresh token"
						return this.refreshToken().mergeMap(data => {
							if (!this.globals.getGlobal('isMobile')) {
								// console.error(result && result._body && JSON.stringify(result.json()));
								data = (data && data._body) ? data.json() : {};
							} else {
								// console.error(result && result.data && JSON.parse(result.data));
								data = (data && data.data) ? JSON.parse(data.data) : {};
							}

							data = this.updateToken(data);

							return Observable.of(data);
						}).catch(err => {
							return skipErrorHandle ? Observable.throw(error) : Observable.throw(this._handleError(error, url, error && (error.status < 500)));
						}).mergeMap(data => {
							return this.request(type, url, body);
						});
					}

					if (this.globals.getGlobal('isRegistered') && error.status == 0) {
						this.cleanAuth();
					}
					
					//just an ordinary error, so throw it
					return skipErrorHandle ?
						Observable.throw(error) :
						Observable.throw(this._handleError(error, url));
				});
		}

		this.setIdle();
	};

	updateToken(data) {
		if (data.error) {
			this.cleanAuth();
			return;
		}

		data.timestamp = new Date();
		this.store.dispatch(new AuthActions.RefreshToken(data));
		this.setAuthorizationHeader(data.access_token);

		return data;
	}

	private _request(type: string, url: string, body?: any) {
		let observableRes;

		if (type === PulseHttpClientProvider.RequestType.POST) {
			observableRes = this._post(this._buildUrl(url), body);
		}

		if (type === PulseHttpClientProvider.RequestType.GET) {
			observableRes = this._get(this._buildUrl(url));
		}

		if (type === PulseHttpClientProvider.RequestType.DELETE) {
			observableRes = this._delete(this._buildUrl(url));
		}

		return observableRes;
	}

	cleanAuth() {
		this.store.dispatch(new AuthActions.Logout());
		this.setAuthorizationHeader();
		window.location.hash = "";
		window.location.reload();
	}

	refreshToken() {
		let auth = Storage.get('authentication');

		return this._request(PulseHttpClientProvider.RequestType.POST, "/auth/stayinalive", {
			"refresh_token": auth.refresh_token,
			"access_token": auth.access_token
		})
	}

	setIdle() {
		this.loading.next('idle');
	}

	setBusy() {
		this.loading.next('loading');
	}

	setHeader(key: string, value: string) {
		if (!key) {
			return
		}

		this.httpNative.setHeader(key, value);
		this._requestOptions.headers.set(key, value);
	}

	setAuthorizationHeader(value?: string) {
		this.setHeader("Authorization", value ? "Bearer " + value : "");
	}

	getLoading() {
		return this.loading;
	}

	showAlert(options) {
		let alert = this.alertCtrl.create(options);

		alert.present();

		return alert;
	}

	private _get(url: string) {
		if (!this.globals.getGlobal('isMobile')) {
			return this.httpWeb.get(url, this._requestOptions);
		} else {
			return Observable.fromPromise(this.httpNative.get(url, {}, {}));
		}
	};

	private _post(url: string, data?: any) {

		if (!this.globals.getGlobal('isMobile')) {
			let body = data ? JSON.stringify(data) : "";
			return this.httpWeb.post(url, body, this._requestOptions);
		} else {
			this.httpNative.setDataSerializer("json");
			return Observable.fromPromise(this.httpNative.post(url, data, {}));
		}
	};

	private _delete(url) {
		if (!this.globals.getGlobal('isMobile')) {
			return this.httpWeb.delete(url, this._requestOptions);
		} else {
			return Observable.fromPromise(this.httpNative.delete(url, {}, {}));
		}
	}

	private _buildUrl(url: string): string {
		return this._baseUrl + url;
	};

	private _parseError(error) {
		try {
			let err = !this.globals.getGlobal('isMobile') ? error.json() : JSON.parse(error.error);
			return err && (err.Message);
		} catch (e) {
			return "";
		}
	}
}
