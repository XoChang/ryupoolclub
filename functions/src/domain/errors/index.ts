export class RecursoNoEncontradoError extends Error {
  constructor(recurso: string, id: string) {
    super(`${recurso} no encontrado: ${id}`);
    this.name = 'RecursoNoEncontradoError';
  }
}

export class EstadoInvalidoError extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = 'EstadoInvalidoError';
  }
}

export class ReservaConAsociacionesError extends Error {
  constructor(mesaId: string) {
    super(`No se puede eliminar: el tipo de mesa ${mesaId} tiene reservas asociadas. Desactívalo en su lugar.`);
    this.name = 'ReservaConAsociacionesError';
  }
}

export class MesaNoDisponibleError extends Error {
  constructor(mesaId: string) {
    super(`La mesa ${mesaId} no está libre ahora mismo (ya tiene una sesión en curso o una reserva activa).`);
    this.name = 'MesaNoDisponibleError';
  }
}
