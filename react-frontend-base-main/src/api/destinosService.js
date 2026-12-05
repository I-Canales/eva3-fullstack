import api from './axiosConfig';

export const listarDestinos = () => api.get('/destinos');
export const crearDestino = (data) => api.post('/destinos', data);
export const eliminarDestino = (id) => api.delete(`/destinos/${id}`);
