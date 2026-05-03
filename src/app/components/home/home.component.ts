import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  constructor(private router: Router) {}

  irAUsuarios(): void {
    sessionStorage.removeItem('espacioSeleccionadoId');
    this.router.navigate(['/usuarios/nuevo']);
  }

  irAEspacios(): void {
    sessionStorage.removeItem('espacioSeleccionadoId');
    this.router.navigate(['/espacios']);
  }
}
