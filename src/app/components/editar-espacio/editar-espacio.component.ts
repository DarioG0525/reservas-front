import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Espacio } from '../../models/espacio';

@Component({
  selector: 'app-editar-espacio',
  templateUrl: './editar-espacio.component.html',
  styleUrls: ['./editar-espacio.component.css']
})
export class EditarEspacioComponent implements OnInit {
  espacioForm!: FormGroup;
  loading = true;
  error: string | null = null;
  espacioId: number | null = null;
  espacio: Espacio | null = null;
  modoCreacion = false;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.espacioForm = this.fb.group({
      nombre: ['', Validators.required],
      tipo: ['', Validators.required],
      capacidad: ['', [Validators.required, Validators.min(1)]],
      descripcion: ['', Validators.required],
      horario_disponible: ['', Validators.required],
      precio_hora: ['', [Validators.required, Validators.min(0)]],
      disponible: [true]
    });
  }

  ngOnInit(): void {
    this.espacioId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.espacioId) {
      this.cargarEspacio();
      return;
    }

    this.modoCreacion = true;
    this.loading = false;
    this.espacioForm.patchValue({
      tipo: 'sala_danza',
      capacidad: 10,
      horario_disponible: '08:00 - 14:00',
      precio_hora: 10000,
      disponible: true
    });
  }

  cargarEspacio(): void {
    if (!this.espacioId) return;
    this.apiService.getEspacio(this.espacioId).subscribe({
      next: (espacio: Espacio) => {
        this.espacio = espacio;
        this.espacioForm.patchValue({
          nombre: espacio.nombre,
          tipo: espacio.tipo,
          capacidad: espacio.capacidad,
          descripcion: espacio.descripcion,
          horario_disponible: espacio.horario_disponible,
          precio_hora: espacio.precio_hora,
          disponible: espacio.disponible
        });
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar espacio: ' + err.message;
        this.loading = false;
      }
    });
  }

  guardarCambios(): void {
    if (this.espacioForm.invalid) {
      return;
    }

    const datosActualizados = this.espacioForm.value;

    if (this.modoCreacion) {
      this.apiService.createEspacio(datosActualizados).subscribe({
        next: () => {
          this.router.navigate(['/espacios']);
        },
        error: (err) => {
          this.error = 'Error al crear espacio: ' + err.message;
        }
      });
      return;
    }

    if (!this.espacioId) {
      return;
    }

    this.apiService.updateEspacio(this.espacioId, datosActualizados).subscribe({
      next: () => {
        this.router.navigate(['/espacios']);
      },
      error: (err) => {
        this.error = 'Error al actualizar espacio: ' + err.message;
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/espacios']);
  }
}
