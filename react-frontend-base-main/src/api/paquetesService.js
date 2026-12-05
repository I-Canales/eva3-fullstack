import api from './axiosConfig';

export const listarPaquetes = () => api.get('/paquetes');
export const crearPaquete = (data) => api.post('/paquetes', data);
