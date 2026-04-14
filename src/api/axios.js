// import axios from 'axios';

// const api = axios.create({
//   // В dev режиме: запросы идут на localhost:8080
//   // В продакшене (Docker): Nginx проксирует /api/* на backend контейнер
//   // Vite автоматически подставляет нужный baseURL через переменную окружения
  
//   baseURL: import.meta.env.VITE_API_URL || '/api/v1',
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem('token');
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       localStorage.removeItem('token');
//       localStorage.removeItem('user');
//       window.location.href = '/login';
//     }
//     return Promise.reject(error);
//   }
// );

// export default api;



import axios from 'axios';

// В dev режиме запросы идут через Vite proxy на localhost:8080
// В продакшене (Docker) Nginx сам проксирует /api/* на backend контейнер
// Переменная VITE_API_URL задаётся в .env файле если нужно переопределить
const baseURL = import.meta.env.VITE_API_URL ?? (
  import.meta.env.DEV
    ? 'http://localhost:8080/api/v1'  // dev — напрямую на Spring Boot
    : '/api/v1'                        // prod — через Nginx proxy
);

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;