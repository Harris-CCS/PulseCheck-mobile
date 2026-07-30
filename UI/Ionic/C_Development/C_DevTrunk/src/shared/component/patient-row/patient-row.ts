import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { GlobalVars } from '../../utils/globals';

@Component({
  	selector: 'patient-row',
	templateUrl: 'patient-row.html',
	changeDetection: ChangeDetectionStrategy.OnPush
})

export class PatientComponent {
  	@Input() patient;
  	@Input() simpleRow: boolean = false;

  	constructor(
		private globals: GlobalVars
	) {}
}
