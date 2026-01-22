export type Profile = {
  id: number | string; // Soportar tanto number (legacy) como string (UUID de BD)
  name: string;
  role: string;
  email: string;
  status: string; // 'Activo' | 'Inactivo' | 'En Pausa'
  avatarUrl: string;
}