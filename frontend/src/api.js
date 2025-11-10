import axios from 'axios';

const DEFAULT_BASE = 'http://localhost:5000/EduPlanner';
const CACHED_KEY = 'apiBaseEduPlanner';

// Create axios instance with default config
const api = axios.create({
  baseURL: localStorage.getItem(CACHED_KEY) || DEFAULT_BASE,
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

async function probeAndSetBase() {
  const cached = localStorage.getItem(CACHED_KEY);
  if (cached) {
    api.defaults.baseURL = cached;
    return cached;
  }
  const portsToTry = [5000, 5001, 5002, 5003, 5004, 5005];
  for (const port of portsToTry) {
    const candidate = `http://localhost:${port}/EduPlanner`;
    try {
      // lightweight health check
      await axios.get(`${candidate}/health`, { timeout: 800 });
      api.defaults.baseURL = candidate;
      localStorage.setItem(CACHED_KEY, candidate);
      return candidate;
    } catch (_) {
      // try next
    }
  }
  // keep default if none responded
  api.defaults.baseURL = DEFAULT_BASE;
  return DEFAULT_BASE;
}

let probing = null;
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    // On network error, probe for current backend port and retry once
    const shouldProbe = !error.response && (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK');
    if (shouldProbe) {
      try {
        if (!probing) probing = probeAndSetBase();
        await probing;
        probing = null;
        const original = error.config;
        original.baseURL = api.defaults.baseURL;
        return api.request(original);
      } catch (_) {
        probing = null;
      }
    }
    return Promise.reject(error);
  }
);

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
  getAll: (branchId) => 
    api.get('/classrooms', { params: branchId ? { branchId } : {} }),
  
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
  getAll: (classId, branchId) => 
    api.get('/timetable', { params: { ...(classId && { classId }), ...(branchId && { branchId }) } }),
  
  getByClass: (classId) => 
    api.get(`/timetable/class/${classId}`),
  
  getMyClass: () => 
    api.get('/timetable/my-class'),
  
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
  
  download: () => 
    api.get('/timetable/download', { responseType: 'blob' }),
};

// Students API
export const studentsAPI = {
  getAll: () => 
    api.get('/students'),
  
  getById: (id) => 
    api.get(`/students/${id}`),
  
  getMyInfo: () => 
    api.get('/students/me/info'),
  
  create: (data) => 
    api.post('/students', data),
  
  update: (id, data) => 
    api.put(`/students/${id}`, data),
  
  delete: (id) => 
    api.delete(`/students/${id}`),
};

// Branches API
export const branchesAPI = {
  getAll: () => 
    api.get('/branches'),
  
  getById: (id) => 
    api.get(`/branches/${id}`),
  
  create: (data) => 
    api.post('/branches', data),
  
  update: (id, data) => 
    api.put(`/branches/${id}`, data),
  
  delete: (id) => 
    api.delete(`/branches/${id}`),
};

// Breaks API
export const breaksAPI = {
  getAll: (classId) => 
    api.get('/breaks', { params: classId ? { classId } : {} }),
  
  getByClass: (classId) => 
    api.get(`/breaks/class/${classId}`),
  
  getMyClass: () => 
    api.get('/breaks/my-class'),
  
  create: (data) => 
    api.post('/breaks', data),
  
  createBulk: (data) => 
    api.post('/breaks/bulk', data),
  
  update: (id, data) => 
    api.put(`/breaks/${id}`, data),
  
  delete: (id) => 
    api.delete(`/breaks/${id}`),
};

export default api;



