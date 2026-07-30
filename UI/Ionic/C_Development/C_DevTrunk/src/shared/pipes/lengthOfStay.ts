import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  	name: 'lengthOfStay'
})

export class LengthOfStay implements PipeTransform {
	transform(value: number): string {
		let units = {
			// "y": 24*60*365,
			// "m": 24*60*30,
			// "w": 24*60*7,
			"d": 24*60,
			"h": 60,
			"m": 1
		}
		let timeOutput = "";

		if (value <= 100) {
			timeOutput += this.addSuffix(value, "min");
		} else {
			for (let name in units) {
				let p = Math.floor(value/units[name]);

				if (p > 0) {
					timeOutput += this.addSuffix(p, name);
				}

				if (name == 'd' && p > 10) {
					break;
				}

				value %= units[name];
			}
		}

		return timeOutput;
	}

	addSuffix(val, name) {
		let output = val + name;

		if (val >= 2 && name == "min") {
			output += "s";
		}

		return output + " ";
	}
}