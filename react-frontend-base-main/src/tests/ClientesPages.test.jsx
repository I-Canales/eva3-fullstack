import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { clienteService } from '../api/entidadService';
import ClientesPage from '../pages/ClientesPage';

vi.mock('../api/entidadService', () => ({
  clienteService: {
    listar: vi.fn(),
    crear: vi.fn(),
    eliminar: vi.fn(),
  },
}));

describe('ClientesPage (CU-02)', () => {
  it('renderiza los pasajeros registrados', async () => {
    clienteService.listar.mockResolvedValueOnce([
      { id: 1, nombre: 'Camila Soto', email: 'camila@correo.cl', telefono: '+56911112222' },
    ]);

    render(<ClientesPage />);

    expect(await screen.findByText('Camila Soto')).toBeInTheDocument();
    expect(screen.getByText('camila@correo.cl')).toBeInTheDocument();
  });

  it('registra un nuevo pasajero y actualiza la lista', async () => {
    const user = userEvent.setup();
    clienteService.listar
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { id: 2, nombre: 'Diego Paz', email: 'diego@correo.cl', telefono: '+56933334444' },
      ]);
    clienteService.crear.mockResolvedValueOnce({ id: 2 });

    render(<ClientesPage />);

    await user.type(screen.getByLabelText(/Nombre completo/i), 'Diego Paz');
    await user.type(screen.getByLabelText(/Correo electrónico/i), 'diego@correo.cl');
    await user.type(screen.getByLabelText(/Teléfono/i), '+56933334444');
    await user.click(screen.getByRole('button', { name: /Guardar Registro/i }));

    await waitFor(() => {
      expect(clienteService.crear).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByText('Diego Paz')).toBeInTheDocument();
  });

  it('muestra alerta si el backend retorna error de validación', async () => {
    const user = userEvent.setup();
    clienteService.listar.mockResolvedValueOnce([]);
    clienteService.crear.mockRejectedValueOnce(new Error('email: Correo inválido'));

    render(<ClientesPage />);

    await user.type(screen.getByLabelText(/Nombre completo/i), 'Test');
    await user.click(screen.getByRole('button', { name: /Guardar Registro/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('Correo inválido');
  });
});