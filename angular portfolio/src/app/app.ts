import { Component } from '@angular/core';
import { ProfileComponent } from './profile/profile';
import { EducationComponent } from './education/education';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ProfileComponent, EducationComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
