import { Component } from '@angular/core';
import { LoginService } from '../../../login/services/login-service';
import { ServerConfigurationService } from '../../../../shared/services/server-configuration-service';

@Component({
  selector: 'user-pass',
  templateUrl: 'user-pass.html'
})
export class UserPassComponent {
  private username;
  private password;
  private disableResend: boolean;
  private sub;

  constructor(private loginService:LoginService,
              private serverConf: ServerConfigurationService) { }

  loginUser() {
    this.disableResend = true;
    this.sub = this.loginService.login(this.username, this.password)
      .subscribe(
        result=>result,
        error=>{
          this.password = '';
          this.disableResend = false
        }
      );
  }

  onConfigureServer() {
      this.serverConf.show();
  }

  ngOnDestroy(){
    this.sub && this.sub.unsubscribe();
  }
}
