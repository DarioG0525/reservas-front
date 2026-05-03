export interface Espacio {
  id?: number;
  nombre: string;
  tipo: 'sala_danza' | 'estudio_grabacion' | 'salon_pintura' | 'laboratorio_fotografia' | 'otro';
  capacidad: number;
  descripcion?: string;
  horario_disponible?: string;
  precio_hora?: number;
  disponible?: boolean;
  createdAt?: string;
  updatedAt?: string;
}