import { Component } from '@angular/core';

@Component({
  selector: 'app-profile',
  standalone: true,
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class ProfileComponent {
  readonly name = 'Vince Raphael S. Ramirez';
  readonly tagline = 'BSIT Student | Aspiring Developer | Tech Enthusiast';
  readonly address = 'Zone 5, Brgy. Doña Brigida, Tolosa, Leyte';
  readonly email = 'rvincraphaels@gmail.com';
  readonly phone = '09054980336';
  readonly photoUrl = '/raphael.jpg';

  readonly personalInfo = [
    { label: 'Date of Birth', value: 'December 26, 2005' },
    { label: 'Place of Birth', value: 'Palo, Leyte' },
    { label: 'Religion', value: 'Roman Catholic' },
    { label: 'Languages Spoken', value: 'Waray-waray, Tagalog, English' },
    { label: 'Gender', value: 'Male' },
    { label: 'Height / Weight', value: '162 cm / 50 kg' },
    { label: 'Citizenship', value: 'Filipino' },
    { label: 'Civil Status', value: 'Single' },
  ];

  readonly fatherName = 'Vincent A. Ramirez';
  readonly motherName = 'Raquel S. Ramirez';
}
