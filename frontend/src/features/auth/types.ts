export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono?: string;
}

export interface AuthResponse {
  token: string;
  username: string;
  role: string;
  easyReadingMode: boolean;
}

export interface Usuario {
  id: number;
  username: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  role: string;
  puntuacion: number;
  avatar: string | null;
  easyReadingMode: boolean;
  gradoId?: number;
  gradoNombre?: string;
}