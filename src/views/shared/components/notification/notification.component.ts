import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification.component.html',
  styleUrl: './notification.component.css'
})
export class NotificationComponent {



  notify = inject(NotificationService)


  type : any = 'success';
  msg : any = 'Something Went Wrong';
  big : boolean = true;
  show : any ;


  // show = new BehaviorSubject<boolean>(false);
  // type: any = ''; 
  // msg: any = '';

  constructor(){
    // //console.log(123);
    
    // this.show = this.notify.showNotification
    // //console.log(this.show);
    
    // this.type = this.notify.notificationType$;
    // this.msg = this.notify.notificationMsg$;

    // //console.log(this.type , this.msg);
    
  }


  ngOnInit() {
    this.notify.notification$.subscribe(notification => {
      if (notification) {        
        this.show = true;
        this.type = notification.type;
        this.msg = notification.msg;
        this.big = notification.largeSize
      } else {
        this.show = false;
      }
    });
  }


  getBackgroundColor(): any{    
    switch (this.type) {
      case 'delete':          
        return {
          bg : 'var(--notify-delete-bg)',
          text : 'var(--notify-delete-text)',
          iconBg: 'var(--notify-delete-icon-bg)',
          border: 'var(--notify-delete-border)',
          glow: 'var(--notify-delete-glow)',
          icon : 'fa-solid fa-trash',
          title: 'Deleted'
        };
      case 'error':          
      return {
        bg : 'var(--notify-error-bg)',
        text : 'var(--notify-error-text)',
        iconBg: 'var(--notify-error-icon-bg)',
        border: 'var(--notify-error-border)',
        glow: 'var(--notify-error-glow)',
        icon : 'fa-solid fa-xmark',
        title: 'Error'
      };
      case 'success':
        return {
          bg : 'var(--notify-success-bg)',
          text : 'var(--notify-success-text)',
          iconBg: 'var(--notify-success-icon-bg)',
          border: 'var(--notify-success-border)',
          glow: 'var(--notify-success-glow)',
          icon: 'fa-solid fa-check',
          title: 'Success'
        };
      case 'warning':
        return {
          bg : 'var(--notify-warning-bg)',
          text : 'var(--notify-warning-text)',
          iconBg: 'var(--notify-warning-icon-bg)',
          border: 'var(--notify-warning-border)',
          glow: 'var(--notify-warning-glow)',
          icon : 'fa-solid fa-triangle-exclamation',
          title: 'Warning'
        };
      case 'info':
        return {
          bg : 'var(--notify-info-bg)',
          text : 'var(--notify-info-text)',
          iconBg: 'var(--notify-info-icon-bg)',
          border: 'var(--notify-info-border)',
          glow: 'var(--notify-info-glow)',
          icon : 'fa-solid fa-circle-info',
          title: 'Information'
        };
      default:
        return {
          bg : 'var(--notify-info-bg)',
          text : 'var(--notify-info-text)',
          iconBg: 'var(--notify-info-icon-bg)',
          border: 'var(--notify-info-border)',
          glow: 'var(--notify-info-glow)',
          icon : 'fa-solid fa-bell',
          title: 'Notice'
        };
    }
  }




}
