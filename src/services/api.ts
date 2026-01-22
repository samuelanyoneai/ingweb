// Este archivo está reservado para futuras integraciones con APIs REST externas
// Por ahora, usamos Supabase directamente desde src/lib/supabase.ts

// import axios from 'axios';

// // Configuración base para futuras peticiones al backend
// // Se debe definir VITE_API_URL en el archivo .env
// const api = axios.create({
//   baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// // Interceptor para agregar token de autenticación si existe
// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem('auth_token');
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

// export default api;

export default null;