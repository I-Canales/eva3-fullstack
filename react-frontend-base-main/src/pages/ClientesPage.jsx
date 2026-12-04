import { useEffect, useState } from 'react';
import { Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { clienteService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

const ESTADO_INICIAL = {
  nombre: '',
  email: '',
  telefono: '',
};

export default function ClientesPage() {
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [formulario, setFormulario] = useState(ESTADO_INICIAL);

  const cargarClientes = async () => {
    try {
      setCargando(true);
      setError('');
      const data = await clienteService.listar();
      setClientes(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarClientes();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormulario((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await clienteService.crear(formulario);
      setFormulario(ESTADO_INICIAL);
      await cargarClientes();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEliminar = async (id) => {
    try {
      setError('');
      await clienteService.eliminar(id);
      await cargarClientes();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2 className="mb-3">Registro de Pasajeros</h2>
      <AlertaError mensaje={error} onClose={() => setError('')} />

      <Row className="g-4">
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Nuevo Pasajero</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="nombre">Nombre completo</Form.Label>
                  <Form.Control
                    id="nombre"
                    name="nombre"
                    value={formulario.nombre}
                    onChange={handleChange}
                    placeholder="Ej: Camila Soto"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="email">Correo electrónico</Form.Label>
                  <Form.Control
                    id="email"
                    type="email"
                    name="email"
                    value={formulario.email}
                    onChange={handleChange}
                    placeholder="Ej: camila@correo.cl"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="telefono">Teléfono</Form.Label>
                  <Form.Control
                    id="telefono"
                    name="telefono"
                    value={formulario.telefono}
                    onChange={handleChange}
                    placeholder="Ej: +56987654321"
                  />
                </Form.Group>

                <Button type="submit" variant="success" className="w-100">
                  Guardar Registro
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Pasajeros Registrados</Card.Header>
            <Card.Body>
              {cargando ? (
                <div className="text-center py-4">
                  <Spinner animation="border" role="status" />
                </div>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Correo</th>
                      <th>Teléfono</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clientes.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center text-muted">
                          No hay pasajeros registrados.
                        </td>
                      </tr>
                    ) : (
                      clientes.map((cliente) => (
                        <tr key={cliente.id}>
                          <td>{cliente.id}</td>
                          <td>{cliente.nombre}</td>
                          <td>{cliente.email || cliente.correo || '-'}</td>
                          <td>{cliente.telefono || '-'}</td>
                          <td>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleEliminar(cliente.id)}
                            >
                              Eliminar
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}