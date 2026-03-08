import { Component, signal } from '@angular/core';
// import {  } from '@angular/router';

import { ToastrModule } from 'ngx-toastr';
import { Camera } from './camera/camera';
@Component({
  selector: 'app-root',
  imports: [Camera,ToastrModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('frontend1');
}
