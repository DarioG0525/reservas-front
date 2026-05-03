import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HomeComponent } from './components/home/home.component';
import { UsuariosComponent } from './components/usuarios/usuarios.component';
import { EspaciosDisponiblesComponent } from './components/espacios-disponibles/espacios-disponibles.component';
import { FormularioReservaComponent } from './components/formulario-reserva/formulario-reserva.component';
import { ConfirmacionReservaComponent } from './components/confirmacion-reserva/confirmacion-reserva.component';
import { EditarUsuarioComponent } from './components/editar-usuario/editar-usuario.component';
import { EditarEspacioComponent } from './components/editar-espacio/editar-espacio.component';
import { EditarReservaComponent } from './components/editar-reserva/editar-reserva.component';

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    UsuariosComponent,
    EspaciosDisponiblesComponent,
    FormularioReservaComponent,
    ConfirmacionReservaComponent,
    EditarUsuarioComponent,
    EditarEspacioComponent,
    EditarReservaComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
