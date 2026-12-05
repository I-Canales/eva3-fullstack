import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReservasPage from '../pages/ReservasPage';
import * as reservasService from '../api/reservasService';
import * as paquetesService from '../api/paquetesService';
import * as clientesService from '../api/clientesService';

vi.mock('../api/reservasService');
vi.mock('../api/paquetesService');
vi.mock('../api/clientesService');

describe('ReservasPage (CU-04)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clientesService.listarClientes.mockResolvedValue({ data: [{ id: 1, nombreCompleto: 'Camila Valdés' }] });
    paquetesService.listarPaquetes.mockResolvedValue({ data: [{ id: 10, titulo: 'Ruta Sur', cuposDisponibles: 1 }] });
    reservasService.listarReservas.mockResolvedValue({
      data: [{
        id: 5,
        cliente: { nombreCompleto: 'Camila Valdés' },
        paqueteTuristico: { titulo: 'Ruta Sur' },
        fechaViaje: '2026-12-15',
        cantidadPasajeros: 2,
        totalPagar: 900000,
        estado: 'CONFIRMADA',
      }],
    });
  });

  const llenarFormulario = async () => {
    await screen.findByRole('option', { name: /Ruta Sur/ });
    const [selCliente, selPaquete] = screen.getAllByRole('combobox');
    await userEvent.selectOptions(selCliente, '1');
    await userEvent.selectOptions(selPaquete, '10');
    fireEvent.change(screen.getByLabelText('Fecha de viaje'), { target: { value: '2026-12-15' } });
    await userEvent.type(screen.getByPlaceholderText('Cantidad de pasajeros'), '2');
  };

  test('lista las reservas', async () => {
    render(<ReservasPage />);
    expect(await screen.findByRole('cell', { name: 'Camila Valdés' })).toBeInTheDocument();
    expect(screen.getByText('CONFIRMADA')).toBeInTheDocument();
  });

  test('crea la reserva enviando cliente y paquete como objetos anidados', async () => {
    reservasService.crearReserva.mockResolvedValue({ data: {} });
    render(<ReservasPage />);
    await llenarFormulario();
    await userEvent.click(screen.getByRole('button', { name: 'Reservar' }));

    expect(reservasService.crearReserva).toHaveBeenCalledWith({
      fechaViaje: '2026-12-15',
      cantidadPasajeros: 2,
      cliente: { id: 1 },
      paqueteTuristico: { id: 10 },
    });
  });

  test('muestra la alerta cuando la API responde 400 por falta de cupos', async () => {
    reservasService.crearReserva.mockRejectedValue(new Error('No hay cupos disponibles'));
    render(<ReservasPage />);
    await llenarFormulario();
    await userEvent.click(screen.getByRole('button', { name: 'Reservar' }));

    expect(await screen.findByText('No hay cupos disponibles')).toBeInTheDocument();
  });

  test('cancela una reserva con el id correcto', async () => {
    reservasService.cancelarReserva.mockResolvedValue({ data: {} });
    render(<ReservasPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Cancelar' }));

    expect(reservasService.cancelarReserva).toHaveBeenCalledWith(5);
  });
});