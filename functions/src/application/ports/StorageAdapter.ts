export interface SubirImagenInput {
  buffer: Buffer;
  mime: string;
}

export interface StorageAdapter {
  subirImagenCatalogo(input: SubirImagenInput): Promise<string>;
}
