import { Component, Input } from '@angular/core';

@Component({
    selector: 'vitals-boxes',
    templateUrl: 'vitals-boxes.html'
})
export class VitalsBoxesComponent {
    @Input() set onVitalsReceived(vitals) {
        this.vitals = Array.isArray(vitals) ? vitals : [];
    };
    private vitals: Array<any> = [];

    constructor() {
    }
}
