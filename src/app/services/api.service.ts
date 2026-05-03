import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Usuario } from '../models/usuario';
import { Espacio } from '../models/espacio';
import { Reserva } from '../models/reserva';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  constructor(private http: HttpClient) { }

  // ================= USUARIOS =================
  getUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>('/api/usuarios');
  }

  getUsuario(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`/api/usuarios/${id}`);
  }

  createUsuario(usuario: Usuario): Observable<Usuario> {
    return this.http.post<Usuario>('/api/usuarios', usuario);
  }

  updateUsuario(id: number, usuario: Partial<Usuario>): Observable<Usuario> {
    return this.http.put<Usuario>(`/api/usuarios/${id}`, usuario);
  }

  deleteUsuario(id: number): Observable<any> {
    return this.http.delete(`/api/usuarios/${id}`);
  }

  // ================= ESPACIOS =================
  getEspacios(): Observable<Espacio[]> {
    return this.http.get<Espacio[]>('/api/espacios');
  }

  getEspaciosDisponibles(): Observable<Espacio[]> {
    return this.http.get<Espacio[]>('/api/espacios/disponibles');
  }

  getEspacio(id: number): Observable<Espacio> {
    return this.http.get<Espacio>(`/api/espacios/${id}`);
  }

  createEspacio(espacio: Espacio): Observable<Espacio> {
    return this.http.post<Espacio>('/api/espacios', espacio);
  }

  updateEspacio(id: number, espacio: Partial<Espacio>): Observable<Espacio> {
    return this.http.put<Espacio>(`/api/espacios/${id}`, espacio);
  }

  deleteEspacio(id: number): Observable<any> {
    return this.http.delete(`/api/espacios/${id}`);
  }

  // ================= RESERVAS =================
  getReservas(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>('/api/reservas');
  }

  getReserva(id: number): Observable<Reserva> {
    return this.http.get<Reserva>(`/api/reservas/${id}`);
  }

  getReservasPorUsuario(usuarioId: number): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(`/api/reservas/usuario/${usuarioId}`);
  }

  createReserva(reserva: Reserva): Observable<Reserva> {
    return this.http.post<Reserva>('/api/reservas', reserva);
  }

  updateReserva(id: number, reserva: Partial<Reserva>): Observable<Reserva> {
    return this.http.put<Reserva>(`/api/reservas/${id}`, reserva);
  }

  deleteReserva(id: number): Observable<any> {
    return this.http.delete(`/api/reservas/${id}`);
  }
}