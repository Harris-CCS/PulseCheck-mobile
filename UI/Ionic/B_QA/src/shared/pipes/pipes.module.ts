import { NgModule } from '@angular/core';
import { LengthOfStay } from './lengthOfStay';
import { Age } from './age';
import { Vitals } from './vitals';
import { IsToday } from './isToday';

@NgModule({
    declarations: [
		LengthOfStay,
		Age,
		Vitals,
		IsToday
    ],
    exports: [
		LengthOfStay,
		Age,
		Vitals,
		IsToday
    ]
})

export class PipesModule {}
