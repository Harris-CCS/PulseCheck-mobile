import { Injectable } from '@angular/core';
import { PulseHttpClientProvider } from '../../shared/providers/pulse-http-client/pulse-http-client';
import { Device } from '@ionic-native/device';
import { UniqueDeviceID } from '@ionic-native/unique-device-id';

@Injectable()
export class DeviceRegistrationService {
	private udid;

	constructor(
		private requestProvider: PulseHttpClientProvider,
		private device: Device,
		private uniqueDeviceID: UniqueDeviceID
	) {}

	isRegistered() {
		return this.requestProvider.request(PulseHttpClientProvider.RequestType.GET, "/devices/"+ this.udid, null, true);
	}

	register(code, friendlyName) {
		console.log("registering: ", {
			DeviceId: this.udid,
			Manufacturer: this.device.manufacturer,
			Model: this.device.model,
			OS: this.device.platform,
			OSVersion: this.device.version,
			FriendlyName: friendlyName,
			AuthorizationCode: code
		});

		return this.requestProvider.request(PulseHttpClientProvider.RequestType.POST, "/devices/active", {
			DeviceId: this.udid || this.device.uuid,
			Manufacturer: this.device.manufacturer,
			Model: this.device.model,
			OS: this.device.platform,
			OSVersion: this.device.version,
			FriendlyName: friendlyName,
			AuthorizationCode: code
		});
	}

	setupUDID(callback) {
		this.uniqueDeviceID.get().then((uuid: any) => {
			this.udid = uuid;
			callback();
		}).catch((error: any) => {
			this.udid = this.device.uuid;
			callback();
		});
	}
}
