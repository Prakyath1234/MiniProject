import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  login: (username, password, role) => 
    api.post('/auth/login', { username, password, role }),
  
  register: (userData) => 
    api.post('/auth/register', userData),
  
  getMe: () => 
    api.get('/auth/me'),
};

// Teachers API
export const teachersAPI = {
  getAll: () => 
    api.get('/teachers'),
  
  getById: (id) => 
    api.get(`/teachers/${id}`),
  
  create: (data) => 
    api.post('/teachers', data),
  
  update: (id, data) => 
    api.put(`/teachers/${id}`, data),
  
  delete: (id) => 
    api.delete(`/teachers/${id}`),
};

// Subjects API
export const subjectsAPI = {
  getAll: () => 
    api.get('/subjects'),
  
  getById: (id) => 
    api.get(`/subjects/${id}`),
  
  create: (data) => 
    api.post('/subjects', data),
  
  update: (id, data) => 
    api.put(`/subjects/${id}`, data),
  
  delete: (id) => 
    api.delete(`/subjects/${id}`),
};

// Classrooms API
export const classroomsAPI = {
  getAll: () => 
    api.get('/classrooms'),
  
  getById: (id) => 
    api.get(`/classrooms/${id}`),
  
  create: (data) => 
    api.post('/classrooms', data),
  
  update: (id, data) => 
    api.put(`/classrooms/${id}`, data),
  
  delete: (id) => 
    api.delete(`/classrooms/${id}`),
};

// Timetable API
export const timetableAPI = {
  getAll: () => 
    api.get('/timetable'),
  
  getByTeacher: (teacherId) => 
    api.get(`/timetable/teacher/${teacherId}`),
  
  create: (data) => 
    api.post('/timetable', data),
  
  generate: () => 
    api.post('/timetable/generate'),
  
  update: (id, data) => 
    api.put(`/timetable/${id}`, data),
  
  delete: (id) => 
    api.delete(`/timetable/${id}`),
};

export default api;


