import api from './axiosConfig';

export const listarClientes = () => api.get('/clientes');
export const crearCliente = (data) => api.post('/clientes', data);
export const eliminarCliente = (id) => api.delete(`/clientes/${id}`);
