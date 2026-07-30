import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'age'
})

export class Age implements PipeTransform {
	transform(age: any): string {
		let ageStr:string = "" + age.Value;

		if (age.Unit != 'Year') {
			ageStr += age.Unit[0].toLowerCase();
		}

		return ageStr;
	}
}