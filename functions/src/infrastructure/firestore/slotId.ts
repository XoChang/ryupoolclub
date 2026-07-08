/** Genera un ID determinístico por hora: mesaId + hora en punto (UTC). */
export function generarSlotIds(mesaId: string, inicio: Date, duracionHoras: number): string[] {
  const ids: string[] = [];
  for (let h = 0; h < duracionHoras; h++) {
    const horaSlot = new Date(inicio.getTime() + h * 60 * 60 * 1000);
    const horaISO = horaSlot.toISOString().slice(0, 13); // YYYY-MM-DDTHH
    ids.push(`${mesaId}_${horaISO}`);
  }
  return ids;
}
