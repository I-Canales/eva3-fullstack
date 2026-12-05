import api from './axiosConfig';

export const listarReservas = () => api.get('/reservas');
export const crearReserva = (data) => api.post('/reservas', data);
export const cancelarReserva = (id) => api.patch(`/reservas/${id}/cancelar`);
