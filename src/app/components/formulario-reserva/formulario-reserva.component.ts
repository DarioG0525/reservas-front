import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Espacio } from '../../models/espacio';
import { Usuario } from '../../models/usuario';
import { Reserva } from '../../models/reserva';

@Component({
  selector: 'app-formulario-reserva',
  templateUrl: './formulario-reserva.component.html',
  styleUrl: './formulario-reserva.component.css'
})
export class FormularioReservaComponent implements OnInit {
  espacio: Espacio | null = null;
  espacioId = 0;
  usuarios: Usuario[] = [];
  reservasEspacio: Reserva[] = [];
  weekDays: { date: Date; iso: string; label: string; short: string }[] = [];
  hourSlots: string[] = [];
  horaInicioOpciones: string[] = [];
  horaFinOpciones: string[] = [];
  cargando = false;
  enviando = false;
  error = '';
  exito = '';
  precioTotalEstimado = 0;

  formulario = this.fb.group({
    usuarioId: [Number(sessionStorage.getItem('usuarioActivoId') || 0) || null, Validators.required],
    fecha_reserva: ['', Validators.required],
    hora_inicio: ['08:00', Validators.required],
    hora_fin: ['09:00', Validators.required],
    observaciones: ['']
  });

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.hourSlots = Array.from({ length: 6 }, (_, index) => {
      const hour = 8 + index;
      return `${String(hour).padStart(2, '0')}:00`;
    });
    this.horaInicioOpciones = [...this.hourSlots];
    this.horaFinOpciones = [...this.hourSlots.slice(1), '14:00'];
  }

  ngOnInit(): void {
    const hoy = this.getTodayISO();
    this.formulario.patchValue({ fecha_reserva: hoy });
    this.actualizarSemana(hoy);
    this.actualizarPrecioEstimado();

    this.route.paramMap.subscribe((params) => {
      this.espacioId = Number(params.get('espacioId') || 0);
      this.cargarEspacio();
      this.cargarReservas();
    });

    this.cargarUsuarios();
    this.formulario.get('fecha_reserva')?.valueChanges.subscribe((fecha) => {
      if (fecha) {
        this.actualizarSemana(fecha);
      }
    });
    this.formulario.get('hora_inicio')?.valueChanges.subscribe((horaInicio) => {
      this.actualizarHoraFinOpciones(horaInicio || '08:00');
    });
    this.actualizarHoraFinOpciones(this.formulario.value.hora_inicio || '08:00');
    this.formulario.valueChanges.subscribe(() => this.actualizarPrecioEstimado());
  }

  cargarEspacio(): void {
    if (!this.espacioId) {
      return;
    }

    this.apiService.getEspacio(this.espacioId).subscribe({
      next: (espacio) => {
        this.espacio = espacio;
        this.actualizarPrecioEstimado();
      },
      error: () => {
        this.error = 'No se pudo cargar el espacio seleccionado.';
      }
    });
  }

  cargarUsuarios(): void {
    this.apiService.getUsuarios().subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios;
      },
      error: () => {
        this.error = 'No se pudieron cargar los usuarios.';
      }
    });
  }

  cargarReservas(): void {
    if (!this.espacioId) {
      return;
    }

    this.cargando = true;
    this.apiService.getReservas().subscribe({
      next: (reservas) => {
        this.reservasEspacio = reservas.filter((reserva) => reserva.espacioId === this.espacioId);
        this.cargando = false;
      },
      error: () => {
        this.error = 'No se pudieron cargar las reservas del espacio.';
        this.cargando = false;
      }
    });
  }

  crearReserva(): void {
    if (this.formulario.invalid || !this.espacio || !this.espacio.id) {
      this.formulario.markAllAsTouched();
      this.error = 'Selecciona usuario, fecha y horario para crear la reserva.';
      return;
    }

    const values = this.formulario.getRawValue();
    const usuarioId = Number(values.usuarioId);
    const fecha = values.fecha_reserva || '';
    const inicio = values.hora_inicio || '';
    const fin = values.hora_fin || '';

    if (this.toMinutes(inicio) < this.toMinutes('08:00') || this.toMinutes(fin) > this.toMinutes('14:00')) {
      this.error = 'Solo puedes reservar entre las 08:00 y las 14:00.';
      return;
    }

    if (this.toMinutes(fin) <= this.toMinutes(inicio)) {
      this.error = 'La hora final debe ser mayor que la hora inicial.';
      return;
    }

    if (!this.usuarioExiste(usuarioId)) {
      this.error = 'El usuario seleccionado no existe. Crea uno nuevo primero.';
      return;
    }

    if (this.haySolapeLocal(fecha, inicio, fin)) {
      this.error = 'Ese horario ya está ocupado dentro de la semana seleccionada.';
      return;
    }

    this.enviando = true;
    this.error = '';

    const reserva: Reserva = {
      usuarioId,
      espacioId: this.espacio.id,
      fecha_reserva: this.normalizarFechaISO(fecha),
      hora_inicio: this.normalizarHora(inicio),
      hora_fin: this.normalizarHora(fin),
      observaciones: values.observaciones?.trim() || undefined
    };

    this.apiService.createReserva(reserva).subscribe({
      next: (reservaCreada) => {
        const usuarioSeleccionado = this.usuarios.find((usuario) => usuario.id === usuarioId);
        const reservaCompleta: Reserva = {
          ...reservaCreada,
          fecha_reserva: this.normalizarFechaISO(reservaCreada.fecha_reserva || fecha),
          hora_inicio: this.normalizarHora(reservaCreada.hora_inicio || inicio),
          hora_fin: this.normalizarHora(reservaCreada.hora_fin || fin),
          Usuario: reservaCreada.Usuario || usuarioSeleccionado,
          Espacio: reservaCreada.Espacio || this.espacio || undefined
        };
        sessionStorage.setItem('reserva', JSON.stringify(reservaCompleta));
        this.enviando = false;
        this.router.navigate(['/confirmacion']);
      },
      error: (error) => {
        this.enviando = false;
        this.error = error.error?.message || 'No se pudo crear la reserva.';
      }
    });
  }

  seleccionarBloque(fechaISO: string, hora: string): void {
    const inicio = hora;
    const fin = this.sumarUnaHora(hora);
    this.formulario.patchValue({ fecha_reserva: fechaISO, hora_inicio: inicio, hora_fin: fin });
  }

  estaBloqueado(fechaISO: string, hora: string): boolean {
    const inicio = this.toMinutes(hora);
    const fin = inicio + 60;

    return this.reservasEspacio.some((reserva) => {
      if (this.normalizarFechaISO(reserva.fecha_reserva) !== fechaISO) {
        return false;
      }

      const reservaInicio = this.toMinutes(reserva.hora_inicio);
      const reservaFin = this.toMinutes(reserva.hora_fin);
      return inicio < reservaFin && fin > reservaInicio;
    });
  }

  estaSeleccionado(fechaISO: string, hora: string): boolean {
    return this.formulario.value.fecha_reserva === fechaISO && this.formulario.value.hora_inicio === hora;
  }

  eliminarReservaTemporal(): void {
    this.formulario.patchValue({ hora_inicio: '08:00', hora_fin: '09:00', observaciones: '' });
    this.error = '';
    this.exito = '';
  }

  volver(): void {
    this.router.navigate(['/espacios']);
  }

  irCrearUsuario(): void {
    this.router.navigate(['/usuarios/nuevo']);
  }

  usuarioTexto(usuarioId: number | null | undefined): string {
    if (!usuarioId) {
      return 'Selecciona un usuario';
    }

    return this.usuarios.find((usuario) => usuario.id === usuarioId)?.nombre || 'Usuario no encontrado';
  }

  getUsuarioActivo(): number | null {
    return this.formulario.value.usuarioId || null;
  }

  actualizarSemana(fechaBase: string): void {
    const base = new Date(`${fechaBase}T00:00:00`);
    const day = base.getDay() === 0 ? 7 : base.getDay();
    const monday = new Date(base);
    monday.setDate(base.getDate() - day + 1);

    this.weekDays = Array.from({ length: 7 }, (_, index) => {
      const current = new Date(monday);
      current.setDate(monday.getDate() + index);
      return {
        date: current,
        iso: current.toISOString().slice(0, 10),
        label: current.toLocaleDateString('es-CO', { weekday: 'short' }),
        short: current.toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })
      };
    });
  }

  getTodayISO(): string {
    return new Date().toISOString().slice(0, 10);
  }

  horaTexto(hora: string): string {
    return hora.slice(0, 5);
  }

  trackByUsuario(_: number, usuario: Usuario): number | undefined {
    return usuario.id;
  }

  normalizarHora(hora: string): string {
    return hora.slice(0, 5);
  }

  normalizarFechaISO(fecha: string): string {
    return (fecha || '').slice(0, 10);
  }

  sumarUnaHora(hora: string): string {
    const minutes = this.toMinutes(hora) + 60;
    return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  }

  toMinutes(hora: string): number {
    const [hours, minutes] = (hora || '').slice(0, 5).split(':').map((part) => Number(part));
    return hours * 60 + minutes;
  }

  actualizarHoraFinOpciones(horaInicio: string): void {
    const inicioMinutos = this.toMinutes(horaInicio);
    this.horaFinOpciones = [...this.hourSlots, '14:00'].filter((hora) => this.toMinutes(hora) > inicioMinutos);

    const horaFinActual = this.formulario.value.hora_fin || '';
    if (!this.horaFinOpciones.includes(horaFinActual)) {
      const primeraDisponible = this.horaFinOpciones[0] || '09:00';
      this.formulario.patchValue({ hora_fin: primeraDisponible }, { emitEvent: false });
    }
  }

  usuarioExiste(usuarioId: number): boolean {
    return this.usuarios.some((usuario) => usuario.id === usuarioId);
  }

  calcularDuracionHoras(inicio: string, fin: string): number {
    const minutos = this.toMinutes(fin) - this.toMinutes(inicio);
    return minutos > 0 ? minutos / 60 : 0;
  }

  actualizarPrecioEstimado(): void {
    if (!this.espacio?.precio_hora) {
      this.precioTotalEstimado = 0;
      return;
    }

    const inicio = this.formulario.value.hora_inicio || '';
    const fin = this.formulario.value.hora_fin || '';
    const duracion = this.calcularDuracionHoras(inicio, fin);
    this.precioTotalEstimado = duracion > 0 ? duracion * Number(this.espacio.precio_hora) : 0;
  }

  formatoMoneda(valor: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0
    }).format(valor || 0);
  }

  rangoReservableTexto(): string {
    return '08:00 - 14:00';
  }

  haySolapeLocal(fechaISO: string, horaInicio: string, horaFin: string): boolean {
    const inicio = this.toMinutes(horaInicio);
    const fin = this.toMinutes(horaFin);

    return this.reservasEspacio.some((reserva) => {
      if (this.normalizarFechaISO(reserva.fecha_reserva) !== fechaISO) {
        return false;
      }

      const reservaInicio = this.toMinutes(reserva.hora_inicio);
      const reservaFin = this.toMinutes(reserva.hora_fin);
      return inicio < reservaFin && fin > reservaInicio;
    });
  }

  trackByDay(_: number, day: { iso: string }): string {
    return day.iso;
  }

  trackByHour(_: number, hour: string): string {
    return hour;
  }
}

