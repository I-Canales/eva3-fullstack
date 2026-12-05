import { useEffect, useState } from 'react';
import { Container, Table, Form, Button, Spinner, Alert, Row, Col, Badge } from 'react-bootstrap';
import { listarReservas, crearReserva, cancelarReserva } from '../api/reservasService';
import { listarPaquetes } from '../api/paquetesService';
import { listarClientes } from '../api/clientesService';

const formVacio = {
  clienteId: '',
  paqueteId: '',
  fechaViaje: '',
  cantidadPasajeros: '',
};

function mensajeError(err, porDefecto) {
  const data = err?.response?.data;

  if (typeof data === 'string' && data.trim()) {
    return data;
  }

  return data?.mensaje || data?.message || data?.error || err?.message || porDefecto;
}

export default function ReservasPage() {
  const [reservas, setReservas] = useState([]);
  const [paquetes, setPaquetes] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState(formVacio);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = async () => {
    try {
      setCargando(true);

      const [r, p, c] = await Promise.all([
        listarReservas(),
        listarPaquetes(),
        listarClientes(),
      ]);

      setReservas(r.data);
      setPaquetes(p.data);
      setClientes(c.data);
    } catch {
      setError('No se pudieron cargar los datos');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((anterior) => ({ ...anterior, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await crearReserva({
        fechaViaje: form.fechaViaje,
        cantidadPasajeros: Number(form.cantidadPasajeros),
        cliente: { id: Number(form.clienteId) },
        paqueteTuristico: { id: Number(form.paqueteId) },
      });

      setForm(formVacio);
      await cargar();
    } catch (err) {
      setError(mensajeError(err, 'No se pudo crear la reserva'));
    }
  };

  const handleCancelar = async (id) => {
    setError('');

    try {
      await cancelarReserva(id);
      await cargar();
    } catch (err) {
      setError(mensajeError(err, 'No se pudo cancelar la reserva'));
    }
  };

  return (
    <Container className="mt-4">
      <h2>Reservas</h2>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Form onSubmit={handleSubmit} className="mb-4">
        <Row className="g-2">
          <Col md={3}>
            <Form.Select
              name="clienteId"
              value={form.clienteId}
              onChange={handleChange}
              required
            >
              <option value="">Selecciona pasajero</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombreCompleto}
                </option>
              ))}
            </Form.Select>
          </Col>

          <Col md={3}>
            <Form.Select
              name="paqueteId"
              value={form.paqueteId}
              onChange={handleChange}
              required
            >
              <option value="">Selecciona paquete</option>
              {paquetes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.titulo} ({p.cuposDisponibles} cupos)
                </option>
              ))}
            </Form.Select>
          </Col>

          <Col md={2}>
            <Form.Control
              name="fechaViaje"
              type="date"
              aria-label="Fecha de viaje"
              value={form.fechaViaje}
              onChange={handleChange}
              required
            />
          </Col>

          <Col md={2}>
            <Form.Control
              name="cantidadPasajeros"
              type="number"
              min="1"
              placeholder="Cantidad de pasajeros"
              value={form.cantidadPasajeros}
              onChange={handleChange}
              required
            />
          </Col>

          <Col md={2}>
            <Button type="submit" className="w-100">
              Reservar
            </Button>
          </Col>
        </Row>
      </Form>

      {cargando ? (
        <Spinner animation="border" />
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>ID</th>
              <th>Pasajero</th>
              <th>Paquete</th>
              <th>Fecha</th>
              <th>Pasajeros</th>
              <th>Total</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {reservas.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.cliente?.nombreCompleto}</td>
                <td>{r.paqueteTuristico?.titulo}</td>
                <td>{r.fechaViaje}</td>
                <td>{r.cantidadPasajeros}</td>
                <td>{r.totalPagar}</td>
                <td>
                  <Badge bg={r.estado === 'CONFIRMADA' ? 'success' : 'secondary'}>
                    {r.estado}
                  </Badge>
                </td>
                <td>
                  <Button
                    variant="warning"
                    size="sm"
                    disabled={r.estado !== 'CONFIRMADA'}
                    onClick={() => handleCancelar(r.id)}
                  >
                    Cancelar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
}