import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Usuario } from '../../models/usuario';

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.component.html',
  styleUrl: './usuarios.component.css'
})
export class UsuariosComponent implements OnInit {
  usuarios: Usuario[] = [];
  cargando = false;
  enviando = false;
  error = '';
  exito = '';

  usuarioForm = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    telefono: [''],
    tipo: ['miembro']
  });

  usuarioActivoId = Number(sessionStorage.getItem('usuarioActivoId') || 0) || null;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.cargando = true;
    this.apiService.getUsuarios().subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios;
        this.cargando = false;
      },
      error: () => {
        this.error = 'No se pudieron cargar los usuarios.';
        this.cargando = false;
      }
    });
  }

  crearUsuario(): void {
    if (this.usuarioForm.invalid) {
      this.usuarioForm.markAllAsTouched();
      this.error = 'Completa nombre y correo para crear el usuario.';
      return;
    }

    this.enviando = true;
    this.error = '';
    this.exito = '';

    const valores = this.usuarioForm.getRawValue();
    const payload: Usuario = {
      nombre: valores.nombre?.trim() || '',
      email: valores.email?.trim() || '',
      telefono: valores.telefono?.trim() || undefined,
      tipo: valores.tipo as Usuario['tipo']
    };

    this.apiService.createUsuario(payload).subscribe({
      next: (usuarioCreado) => {
        this.usuarios = [usuarioCreado, ...this.usuarios];
        this.usuarioActivoId = usuarioCreado.id || null;
        if (usuarioCreado.id) {
          sessionStorage.setItem('usuarioActivoId', String(usuarioCreado.id));
          sessionStorage.setItem('usuarioActivoNombre', usuarioCreado.nombre);
        }
        this.usuarioForm.reset({ tipo: 'miembro' });
        this.exito = 'Usuario creado correctamente. Ya puedes ir a reservar.';
        this.enviando = false;
      },
      error: (error) => {
        this.error = error.error?.message || 'No se pudo crear el usuario.';
        this.enviando = false;
      }
    });
  }

  usarUsuario(usuario: Usuario): void {
    if (!usuario.id) {
      return;
    }

    this.usuarioActivoId = usuario.id;
    sessionStorage.setItem('usuarioActivoId', String(usuario.id));
    sessionStorage.setItem('usuarioActivoNombre', usuario.nombre);
    this.exito = `Usuario activo: ${usuario.nombre}`;
  }

  editarUsuario(usuario: Usuario): void {
    if (!usuario.id) {
      return;
    }
    this.router.navigate(['/editar/usuario', usuario.id]);
  }

  borrarUsuario(usuario: Usuario): void {
    if (!usuario.id) {
      return;
    }

    const confirmar = confirm(`¿Borrar a ${usuario.nombre}?`);
    if (!confirmar) {
      return;
    }

    this.apiService.deleteUsuario(usuario.id).subscribe({
      next: () => {
        this.usuarios = this.usuarios.filter((item) => item.id !== usuario.id);
        if (this.usuarioActivoId === usuario.id) {
          this.usuarioActivoId = null;
          sessionStorage.removeItem('usuarioActivoId');
          sessionStorage.removeItem('usuarioActivoNombre');
        }
        this.exito = 'Usuario eliminado.';
      },
      error: (error) => {
        this.error = error.error?.message || 'No se pudo borrar el usuario.';
      }
    });
  }

  irAEspacios(): void {
    this.router.navigate(['/espacios']);
  }

  volverInicio(): void {
    this.router.navigate(['/']);
  }

  esActivo(usuario: Usuario): boolean {
    return this.usuarioActivoId === usuario.id;
  }
}
