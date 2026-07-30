import { Pipe, PipeTransform } from '@angular/core';

@Pipe({name: 'isToday'})
export class IsToday implements PipeTransform {
  transform(date: any): boolean {
    let isToday: boolean = false;
    let today = new Date();
    let dateParam = new Date(parseInt(date));

    today.setHours(0, 0, 0, 0);
    dateParam.setHours(0, 0, 0, 0);

    return today.valueOf() === dateParam.valueOf();
  }
}