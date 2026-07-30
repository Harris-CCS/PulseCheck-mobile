import { Injectable } from '@angular/core';
import { Storage } from "../utils/storage";
import { HashService } from '../../shared/services/hash-service';

@Injectable()
export class SettingsService {
    private username;

    constructor() {
    }

    // app is configured if pin is set
    isConfigured(): boolean {
        let pin = Storage.getForUser('pinCode', this.username);
        return pin && pin.length !== 0;
    }

    setPin(pin) {
        // use username to hash pin and save on storage
        Storage.setForUser('pinCode', HashService.encrypt(pin, this.username),  this.username);
    }

    setFingerprint(fingerprint) {
        // use username to hash fingerprintID and save with username namespace fingerpint{username: fingerprintID}
        Storage.setForUser('fingerprint', fingerprint,  this.username);
    }

    getPin() {
        return HashService.decrypt(Storage.getForUser('pinCode', this.username), this.username);;
    }

    getFingerprint() {
        return Storage.getForUser('fingerprint', this.username);
    }

    setUser(username) {
        this.username = username;
    }

    getUser() {
        return this.username;
    }
}
