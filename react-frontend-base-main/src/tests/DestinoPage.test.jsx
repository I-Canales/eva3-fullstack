import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { destinoService } from '../api/entidadService';
import DestinosPage from '../pages/DestinosPage';

vi.mock('../api/entidadService', () => ({
  destinoService: {
    listar: vi.fn(),
    crear: vi.fn(),
    eliminar: vi.fn(),
  },
}));

describe('DestinosPage (CU-01)', () => {
  it('renderiza la lista de destinos obtenida desde el backend', async () => {
    destinoService.listar.mockResolvedValueOnce([
      { id: 1, nombre: 'Puerto Natales', region: 'Magallanes', descripcion: 'Puerta sur' },
    ]);

    render(<DestinosPage />);

    expect(await screen.findByText('Puerto Natales')).toBeInTheDocument();
    expect(screen.getByText('Magallanes')).toBeInTheDocument();
  });

  it('envía un nuevo destino y recarga la tabla', async () => {
    const user = userEvent.setup();
    destinoService.listar
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { id: 2, nombre: 'Coyhaique', region: 'Aysén', descripcion: 'Ríos y bosques' },
      ]);
    destinoService.crear.mockResolvedValueOnce({ id: 2 });

    render(<DestinosPage />);

    await user.type(screen.getByLabelText(/Nombre/i), 'Coyhaique');
    await user.type(screen.getByLabelText(/Región/i), 'Aysén');
    await user.type(screen.getByLabelText(/Descripción/i), 'Ríos y bosques');
    await user.click(screen.getByRole('button', { name: /Guardar Registro/i }));

    await waitFor(() => {
      expect(destinoService.crear).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByText('Coyhaique')).toBeInTheDocument();
  });

  it('muestra una alerta cuando el servicio rechaza la operación', async () => {
    const user = userEvent.setup();
    destinoService.listar.mockResolvedValueOnce([]);
    destinoService.crear.mockRejectedValueOnce(new Error('nombre: El nombre es obligatorio'));

    render(<DestinosPage />);

    await user.type(screen.getByLabelText(/Nombre/i), 'X');
    await user.click(screen.getByRole('button', { name: /Guardar Registro/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('El nombre es obligatorio');
  });
});