import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Reserva } from '../../models/reserva';

@Component({
  selector: 'app-confirmacion-reserva',
  templateUrl: './confirmacion-reserva.component.html',
  styleUrl: './confirmacion-reserva.component.css'
})
export class ConfirmacionReservaComponent {
  reserva: Reserva | null = null;
  borrando = false;
  mensaje = '';

  constructor(private router: Router, private apiService: ApiService) {
    this.cargarReserva();
  }

  cargarReserva(): void {
    const reservaJSON = sessionStorage.getItem('reserva');
    if (reservaJSON) {
      const reservaGuardada = JSON.parse(reservaJSON) as Reserva;
      this.reserva = {
        ...reservaGuardada,
        fecha_reserva: this.normalizarFechaISO(reservaGuardada.fecha_reserva),
        hora_inicio: this.normalizarHora(reservaGuardada.hora_inicio),
        hora_fin: this.normalizarHora(reservaGuardada.hora_fin)
      };

      if (this.reserva.id) {
        this.apiService.getReserva(this.reserva.id).subscribe({
          next: (reservaApi) => {
            this.reserva = {
              ...this.reserva,
              ...reservaApi,
              fecha_reserva: this.normalizarFechaISO(reservaApi.fecha_reserva || this.reserva?.fecha_reserva || ''),
              hora_inicio: this.normalizarHora(reservaApi.hora_inicio || this.reserva?.hora_inicio || ''),
              hora_fin: this.normalizarHora(reservaApi.hora_fin || this.reserva?.hora_fin || '')
            };
            sessionStorage.setItem('reserva', JSON.stringify(this.reserva));
          }
        });
      }
    }
  }

  formatearFecha(fecha: string): string {
    const fechaIso = this.normalizarFechaISO(fecha);
    if (!fechaIso) {
      return 'Fecha no disponible';
    }

    const fechaObj = new Date(`${fechaIso}T00:00:00`);
    if (Number.isNaN(fechaObj.getTime())) {
      return 'Fecha no disponible';
    }

    return fechaObj.toLocaleDateString('es-CO', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  formatearHora(hora: string): string {
    return this.normalizarHora(hora) || '--:--';
  }

  calcularTotal(): string {
    const precioHora = this.reserva?.Espacio?.precio_hora || 0;
    const duracionHoras = (this.toMinutes(this.reserva?.hora_fin || '00:00') - this.toMinutes(this.reserva?.hora_inicio || '00:00')) / 60;
    const total = Math.max(duracionHoras, 0) * precioHora;

    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0
    }).format(total);
  }

  private toMinutes(hora: string): number {
    const [hours, minutes] = this.normalizarHora(hora).split(':').map((part) => Number(part));
    return hours * 60 + minutes;
  }

  private normalizarHora(hora: string): string {
    return (hora || '').slice(0, 5);
  }

  private normalizarFechaISO(fecha: string): string {
    return (fecha || '').slice(0, 10);
  }

  irAlInicio(): void {
    sessionStorage.removeItem('reserva');
    this.router.navigate(['/']);
  }

  hacerOtraReserva(): void {
    sessionStorage.removeItem('reserva');
    this.router.navigate(['/espacios']);
  }

  editarReserva(): void {
    if (!this.reserva?.id) {
      return;
    }
    this.router.navigate(['/editar/reserva', this.reserva.id]);
  }

  borrarReserva(): void {
    if (!this.reserva?.id) {
      this.irAlInicio();
      return;
    }

    const confirmar = confirm('¿Quieres borrar esta reserva?');
    if (!confirmar) {
      return;
    }

    this.borrando = true;
    this.apiService.deleteReserva(this.reserva.id).subscribe({
      next: () => {
        sessionStorage.removeItem('reserva');
        this.mensaje = 'Reserva eliminada correctamente.';
        this.borrando = false;
        setTimeout(() => this.router.navigate(['/espacios']), 600);
      },
      error: () => {
        this.mensaje = 'No se pudo borrar la reserva.';
        this.borrando = false;
      }
    });
  }
}

