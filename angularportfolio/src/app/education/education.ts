import { Component } from '@angular/core';

export interface EducationItem {
  level: string;
  school: string;
  program?: string;
  address: string;
  year: string;
  badge?: string;
}

@Component({
  selector: 'app-education',
  standalone: true,
  templateUrl: './education.html',
  styleUrl: './education.css',
})
export class EducationComponent {
  readonly education: EducationItem[] = [
    {
      level: 'Primary Level',
      school: 'Doña Brigida Elementary School',
      address: 'Doña Brigida, Tolosa, Leyte',
      year: '2012–2018',
    },
    {
      level: 'Junior High',
      school: 'Tolosa National High School',
      address: 'Malbog, Tolosa, Leyte',
      year: '2018–2022',
    },
    {
      level: 'Senior High',
      school: 'Tolosa Stand-alone',
      program: 'Humanities and Social Sciences (HUMSS)',
      address: 'Malbog, Tolosa, Leyte',
      year: '2022–2024',
    },
    {
      level: 'Tertiary Level',
      school: 'Eastern Visayas State University – Dulag Campus',
      program: 'Bachelor of Science in Information Technology',
      address: 'Dulag, Leyte',
      year: 'Present',
      badge: 'Currently Enrolled',
    },
  ];
}
