import { Observable } from 'rxjs/Observable';
import { Injectable } from '@angular/core';
import { PulseHttpClientProvider } from '../../shared/providers/pulse-http-client/pulse-http-client';
import { Store } from '@ngrx/store';
import { Auth } from '../models/auth/auth.model';
import { AppState } from '../models/app.state';
import { LoadingController } from 'ionic-angular';
import * as AuthActions from '../models/auth/auth.actions';

@Injectable()
export class AuthenticationService {
	private _authenticationData;
	private keepAliveInterval;
	private authState: Observable<Auth>;
	private warning;

	constructor(
		private requestProvider: PulseHttpClientProvider,
		private store: Store<AppState>,
		private loadingCtrl: LoadingController
	) {
		this.authState = this.store.select('auth');
	}

	login(user:string, pass:string):Observable<any> {
		return this.requestProvider.request(PulseHttpClientProvider.RequestType.POST, "/auth/login", {
			'UserName': user,
			'Password': pass
		}).map(data => {
			data.isAuthenticated = true;
			data.timestamp = new Date();
			data.userName = user;
			this.store.dispatch(new AuthActions.Authenticate(data));
			this.requestProvider.setAuthorizationHeader(data.access_token);
			this.keepAlive();
		});
	}

	logout() {
		this._authenticationData && this.requestProvider.request(PulseHttpClientProvider.RequestType.POST, "/auth/logout", {
			"refresh_token": this._authenticationData.refresh_token,
			"access_token": this._authenticationData.access_token
		}, true).subscribe();
		this.clean();
	}

	keepAlive() {
		if (!this._authenticationData.expires_in) {
			return;
		}

		let expireIn = ((this._authenticationData.expires_in - this.getTimeSinceLastAuth()) * 1000) - 60000;

		if (expireIn > 0) {
			this.keepAliveInterval && this.killKeepAlive();
			this.keepAliveInterval = setTimeout(() => {
				this.refreshToken();
			}, ((this._authenticationData.expires_in - this.getTimeSinceLastAuth()) * 1000) - 60000);
		}
	}

	killKeepAlive() {
		this.keepAliveInterval && clearTimeout(this.keepAliveInterval);
		this.keepAliveInterval = undefined;
	}

	refreshToken() {
		this.requestProvider.request(PulseHttpClientProvider.RequestType.POST, "/auth/stayinalive", {
			"refresh_token": this._authenticationData && this._authenticationData.refresh_token,
			"access_token": this._authenticationData && this._authenticationData.refresh_token
		}).subscribe(data => {
			data = this.requestProvider.updateToken(data);
			Object.assign(this._authenticationData, this._authenticationData, data);
		}, error => {
			error && (error.status < 500) && this.clean();
		});
	}

	clean() {
		this.requestProvider.cleanAuth();
		this.killKeepAlive();
	}

	getAuthState() {
		return this.authState.share();
	}

	getCurrentUser() {
		return this._authenticationData.userName || '';
	}

	isTokenExpired() {
		if (!this._authenticationData.timestamp) {
			return;
		}

		return this.getTimeSinceLastAuth() > this._authenticationData.expires_in
	}

	getTimeSinceLastAuth() {
		let oldDate:any = new Date(this._authenticationData.timestamp);
		let newDate:any = new Date();

		return Math.trunc((newDate - oldDate) / 1000);
	}

	setAuthData(data) {
		this._authenticationData = data;
        data && this.requestProvider.setAuthorizationHeader(data.access_token);
	}

	isAuthenticated() {
		return this._authenticationData && this._authenticationData.isAuthenticated;
	}

	showWarning(txt: string, spinner='hide') {
		if(!this.warning){
			this.warning = this.loadingCtrl.create({
				content: txt,
				spinner: spinner
			});
			this.warning.present();
		}
	}

	hideWarning() {
		this.warning && this.warning.dismiss();
	}
}
