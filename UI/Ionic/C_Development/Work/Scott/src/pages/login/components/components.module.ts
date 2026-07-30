import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { IonicModule } from 'ionic-angular';
import { UserPassComponent } from '../components/user-pass/user-pass';

@NgModule({
	declarations: [
        UserPassComponent
    ],
	imports: [
        CommonModule,
		IonicModule
    ],
	exports: [
        UserPassComponent
    ]
})

export class ComponentsModule {}
