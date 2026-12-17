import { Component } from '@angular/core';

@Component({
  selector: 'app-hello',
  templateUrl: './hello.html',
  styleUrl: './hello.css',
})
export class Hello {
  protected readonly message = 'Hello from the Hello component!';
}
