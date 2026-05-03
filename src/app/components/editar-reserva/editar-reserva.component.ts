import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Reserva } from '../../models/reserva';

@Component({
  selector: 'app-editar-reserva',
  templateUrl: './editar-reserva.component.html',
  styleUrls: ['./editar-reserva.component.css']
})
export class EditarReservaComponent implements OnInit {
  reservaForm!: FormGroup;
  loading = true;
  error: string | null = null;
  reservaId: number | null = null;
  reserva: Reserva | null = null;
  horaInicioOpciones: string[] = [];
  horaFinOpciones: string[] = [];
  reservasEspacio: Reserva[] = [];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.generarHoras();
    this.reservaForm = this.fb.group({
      fecha_reserva: ['', Validators.required],
      hora_inicio: ['', Validators.required],
      hora_fin: ['', Validators.required],
      observaciones: ['']
    });
  }

  ngOnInit(): void {
    this.reservaId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.reservaId) {
      this.cargarReserva();
    }

    this.reservaForm.get('hora_inicio')?.valueChanges.subscribe((horaInicio) => {
      this.actualizarHoraFinOpciones(horaInicio || '08:00');
    });
  }

  generarHoras(): void {
    const horasDisponibles: string[] = [];
    for (let i = 8; i < 14; i++) {
      horasDisponibles.push(`${i.toString().padStart(2, '0')}:00`);
    }
    this.horaInicioOpciones = horasDisponibles;
    this.horaFinOpciones = [...horasDisponibles.slice(1), '14:00'];
  }

  cargarReserva(): void {
    if (!this.reservaId) return;
    this.apiService.getReserva(this.reservaId).subscribe({
      next: (reserva: Reserva) => {
        this.reserva = reserva;
        this.reservaForm.patchValue({
          fecha_reserva: this.normalizarFechaISO(reserva.fecha_reserva),
          hora_inicio: this.normalizarHora(reserva.hora_inicio),
          hora_fin: this.normalizarHora(reserva.hora_fin),
          observaciones: reserva.observaciones
        });
        this.actualizarHoraFinOpciones(this.reservaForm.value.hora_inicio || '08:00');
        this.cargarReservasEspacio();
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar reserva: ' + err.message;
        this.loading = false;
      }
    });
  }

  guardarCambios(): void {
    if (this.reservaForm.invalid || !this.reservaId) {
      return;
    }

    const fecha = this.normalizarFechaISO(this.reservaForm.value.fecha_reserva || '');
    const horaInicio = this.normalizarHora(this.reservaForm.value.hora_inicio || '');
    const horaFin = this.normalizarHora(this.reservaForm.value.hora_fin || '');

    if (this.toMinutes(horaInicio) < this.toMinutes('08:00') || this.toMinutes(horaFin) > this.toMinutes('14:00')) {
      this.error = 'Solo puedes reservar entre las 08:00 y las 14:00.';
      return;
    }

    if (this.toMinutes(horaFin) <= this.toMinutes(horaInicio)) {
      this.error = 'La hora final debe ser mayor que la hora inicial.';
      return;
    }

    if (this.haySolape(fecha, horaInicio, horaFin)) {
      this.error = 'Ese horario ya está ocupado para este espacio.';
      return;
    }

    const datosActualizados = {
      ...this.reservaForm.value,
      fecha_reserva: fecha,
      hora_inicio: horaInicio,
      hora_fin: horaFin
    };

    this.apiService.updateReserva(this.reservaId, datosActualizados).subscribe({
      next: (reservaActualizada) => {
        const reservaCompleta: Reserva = {
          ...this.reserva,
          ...reservaActualizada,
          fecha_reserva: fecha,
          hora_inicio: horaInicio,
          hora_fin: horaFin
        };
        sessionStorage.setItem('reserva', JSON.stringify(reservaCompleta));
        this.router.navigate(['/confirmacion']);
      },
      error: (err) => {
        this.error = 'Error al actualizar reserva: ' + err.message;
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/confirmacion']);
  }

  private cargarReservasEspacio(): void {
    if (!this.reserva?.espacioId) {
      return;
    }

    this.apiService.getReservas().subscribe({
      next: (reservas) => {
        this.reservasEspacio = reservas.filter((item) => item.espacioId === this.reserva?.espacioId && item.id !== this.reservaId);
      }
    });
  }

  private actualizarHoraFinOpciones(horaInicio: string): void {
    const inicioMinutos = this.toMinutes(horaInicio);
    this.horaFinOpciones = [...this.horaInicioOpciones, '14:00'].filter((hora) => this.toMinutes(hora) > inicioMinutos);

    const horaFinActual = this.normalizarHora(this.reservaForm.value.hora_fin || '');
    if (!this.horaFinOpciones.includes(horaFinActual)) {
      this.reservaForm.patchValue({ hora_fin: this.horaFinOpciones[0] || '09:00' }, { emitEvent: false });
    }
  }

  private haySolape(fecha: string, horaInicio: string, horaFin: string): boolean {
    const inicioMin = this.toMinutes(horaInicio);
    const finMin = this.toMinutes(horaFin);

    return this.reservasEspacio.some((reserva) => {
      if (this.normalizarFechaISO(reserva.fecha_reserva) !== fecha) {
        return false;
      }

      const reservaInicio = this.toMinutes(reserva.hora_inicio);
      const reservaFin = this.toMinutes(reserva.hora_fin);
      return inicioMin < reservaFin && finMin > reservaInicio;
    });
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
}
