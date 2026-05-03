import { Usuario } from './usuario';
import { Espacio } from './espacio';

export interface Reserva {
  id?: number;
  usuarioId: number;
  espacioId: number;
  fecha_reserva: string;
  hora_inicio: string;
  hora_fin: string;
  estado?: 'pendiente' | 'confirmada' | 'cancelada' | 'finalizada';
  observaciones?: string;
  Usuario?: Usuario;
  Espacio?: Espacio;
  createdAt?: string;
  updatedAt?: string;
}