import {Injectable} from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { AuthenticationService } from '../../../shared/services/authentication-service';

@Injectable()
export class LoginService{
    constructor(private authService: AuthenticationService) { }

    login(user:string, pass:string):Observable<any> {
       return this.authService.login(user, pass);
    }

    /**
     * Should :
     *  - on first activation : request activation from server, with email confirmation
     *  - confirm device is active with the server
     *  return : boolean true/false;
     */
    isDeActivated() {
        return false;
    }

    getAuthenticated() {
        return this.authService.getAuthState();
    }
}
