import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Espacio } from '../../models/espacio';

@Component({
  selector: 'app-espacios-disponibles',
  templateUrl: './espacios-disponibles.component.html',
  styleUrl: './espacios-disponibles.component.css'
})
export class EspaciosDisponiblesComponent implements OnInit {
  espacios: Espacio[] = [];
  cargando = false;
  error = '';
  exito = '';
  usuarioActivoNombre = sessionStorage.getItem('usuarioActivoNombre') || '';

  constructor(private apiService: ApiService, private router: Router) {}

  ngOnInit(): void {
    this.cargarEspacios();
  }

  cargarEspacios(): void {
    this.cargando = true;
    this.error = '';
    this.apiService.getEspacios().subscribe({
      next: (datos) => {
        this.espacios = datos;
        this.cargando = false;
      },
      error: () => {
        this.error = 'No se pudieron cargar los espacios disponibles.';
        this.cargando = false;
      }
    });
  }

  reservar(espacio: Espacio): void {
    if (espacio.id) {
      sessionStorage.setItem('espacioSeleccionadoId', String(espacio.id));
      sessionStorage.setItem('espacioSeleccionadoNombre', espacio.nombre);
      this.router.navigate(['/reservar', espacio.id]);
    }
  }

  borrarEspacio(espacio: Espacio): void {
    if (!espacio.id) {
      return;
    }

    const confirmar = confirm(`¿Borrar ${espacio.nombre}?`);
    if (!confirmar) {
      return;
    }

    this.apiService.deleteEspacio(espacio.id).subscribe({
      next: () => {
        this.espacios = this.espacios.filter((item) => item.id !== espacio.id);
        this.exito = 'Espacio eliminado.';
      },
      error: (error) => {
        this.error = error.error?.message || 'No se pudo borrar el espacio.';
      }
    });
  }

  volverInicio(): void {
    this.router.navigate(['/']);
  }

  irCrearUsuario(): void {
    this.router.navigate(['/usuarios/nuevo']);
  }

  irCrearEspacio(): void {
    this.router.navigate(['/espacios/nuevo']);
  }

  getTipoBadge(tipo: string): string {
    const badges: Record<string, string> = {
      sala_danza: 'Danza',
      estudio_grabacion: 'Grabación',
      salon_pintura: 'Pintura',
      laboratorio_fotografia: 'Fotografía',
      otro: 'Otro'
    };

    return badges[tipo] || tipo;
  }

  trackById(_: number, espacio: Espacio): number | undefined {
    return espacio.id;
  }

  formatoMoneda(valor: number | null | undefined): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0
    }).format(Number(valor || 0));
  }
}

