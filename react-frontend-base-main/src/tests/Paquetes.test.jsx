import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PaquetesPage from '../pages/PaquetesPage';
import * as paquetesService from '../api/paquetesService';
import * as destinosService from '../api/destinosService';

vi.mock('../api/paquetesService');
vi.mock('../api/destinosService');

describe('PaquetesPage (CU-03)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    destinosService.listarDestinos.mockResolvedValue({ data: [{ id: 1, ciudad: 'Patagonia' }] });
    paquetesService.listarPaquetes.mockResolvedValue({
      data: [{ id: 10, titulo: 'Ruta Sur', dias: 5, precioPorPersona: 450000, cuposDisponibles: 8, destino: { id: 1, ciudad: 'Patagonia' } }],
    });
  });

  test('muestra los paquetes que devuelve la API', async () => {
    render(<PaquetesPage />);
    expect(await screen.findByText('Ruta Sur')).toBeInTheDocument();
    expect(screen.getByText('450000')).toBeInTheDocument();
  });

  test('crea un paquete enviando el destino como objeto anidado', async () => {
    paquetesService.crearPaquete.mockResolvedValue({ data: {} });
    render(<PaquetesPage />);
    await screen.findByRole('option', { name: 'Patagonia' });

    await userEvent.type(screen.getByPlaceholderText('Título'), 'Aventura');
    await userEvent.type(screen.getByPlaceholderText('Días'), '5');
    await userEvent.type(screen.getByPlaceholderText('Precio por persona'), '1000');
    await userEvent.type(screen.getByPlaceholderText('Cupos disponibles'), '5');
    await userEvent.selectOptions(screen.getByRole('combobox'), '1');
    await userEvent.click(screen.getByRole('button', { name: 'Crear' }));

    expect(paquetesService.crearPaquete).toHaveBeenCalledWith({
      titulo: 'Aventura',
      dias: 5,
      precioPorPersona: 1000,
      cuposDisponibles: 5,
      destino: { id: 1 },
    });
  });
});