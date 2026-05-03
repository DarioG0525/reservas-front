import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Usuario } from '../../models/usuario';

@Component({
  selector: 'app-editar-usuario',
  templateUrl: './editar-usuario.component.html',
  styleUrls: ['./editar-usuario.component.css']
})
export class EditarUsuarioComponent implements OnInit {
  usuarioForm!: FormGroup;
  loading = true;
  error: string | null = null;
  usuarioId: number | null = null;
  usuario: Usuario | null = null;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.usuarioForm = this.fb.group({
      nombre: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['', Validators.required],
      tipo: ['cliente', Validators.required]
    });
  }

  ngOnInit(): void {
    this.usuarioId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.usuarioId) {
      this.cargarUsuario();
    }
  }

  cargarUsuario(): void {
    if (!this.usuarioId) return;
    this.apiService.getUsuario(this.usuarioId).subscribe({
      next: (usuario: Usuario) => {
        this.usuario = usuario;
        this.usuarioForm.patchValue({
          nombre: usuario.nombre,
          email: usuario.email,
          telefono: usuario.telefono,
          tipo: usuario.tipo
        });
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar usuario: ' + err.message;
        this.loading = false;
      }
    });
  }

  guardarCambios(): void {
    if (this.usuarioForm.invalid || !this.usuarioId) {
      return;
    }

    const datosActualizados = this.usuarioForm.value;
    this.apiService.updateUsuario(this.usuarioId, datosActualizados).subscribe({
      next: () => {
        sessionStorage.setItem('usuarioId', this.usuarioId!.toString());
        this.router.navigate(['/usuarios/nuevo']);
      },
      error: (err) => {
        this.error = 'Error al actualizar usuario: ' + err.message;
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/usuarios/nuevo']);
  }
}
