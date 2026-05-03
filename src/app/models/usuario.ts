export interface Usuario {
  id?: number;
  nombre: string;
  email: string;
  telefono?: string;
  tipo?: 'miembro' | 'administrador';
  createdAt?: string;
  updatedAt?: string;
}