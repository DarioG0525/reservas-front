import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { UsuariosComponent } from './components/usuarios/usuarios.component';
import { EspaciosDisponiblesComponent } from './components/espacios-disponibles/espacios-disponibles.component';
import { FormularioReservaComponent } from './components/formulario-reserva/formulario-reserva.component';
import { ConfirmacionReservaComponent } from './components/confirmacion-reserva/confirmacion-reserva.component';
import { EditarUsuarioComponent } from './components/editar-usuario/editar-usuario.component';
import { EditarEspacioComponent } from './components/editar-espacio/editar-espacio.component';
import { EditarReservaComponent } from './components/editar-reserva/editar-reserva.component';

const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'usuarios/nuevo', component: UsuariosComponent },
  { path: 'editar/usuario/:id', component: EditarUsuarioComponent },
  { path: 'espacios', component: EspaciosDisponiblesComponent },
  { path: 'espacios/nuevo', component: EditarEspacioComponent },
  { path: 'editar/espacio/:id', component: EditarEspacioComponent },
  { path: 'reservar/:espacioId', component: FormularioReservaComponent },
  { path: 'reserva/:espacioId', component: FormularioReservaComponent },
  { path: 'confirmacion', component: ConfirmacionReservaComponent },
  { path: 'editar/reserva/:id', component: EditarReservaComponent },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
