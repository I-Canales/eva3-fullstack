import { useEffect, useState } from 'react';
import { Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { destinoService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

const ESTADO_INICIAL = {
  nombre: '',
  region: '',
  descripcion: '',
};

export default function DestinosPage() {
  const [destinos, setDestinos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [formulario, setFormulario] = useState(ESTADO_INICIAL);

  const cargarDestinos = async () => {
    try {
      setCargando(true);
      setError('');
      const data = await destinoService.listar();
      setDestinos(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDestinos();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormulario((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await destinoService.crear(formulario);
      setFormulario(ESTADO_INICIAL);
      await cargarDestinos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEliminar = async (id) => {
    try {
      setError('');
      await destinoService.eliminar(id);
      await cargarDestinos();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2 className="mb-3">Gestión de Destinos</h2>
      <AlertaError mensaje={error} onClose={() => setError('')} />

      <Row className="g-4">
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Nuevo Destino</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="nombre">Nombre</Form.Label>
                  <Form.Control
                    id="nombre"
                    name="nombre"
                    value={formulario.nombre}
                    onChange={handleChange}
                    placeholder="Ej: Puerto Natales"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="region">Región</Form.Label>
                  <Form.Control
                    id="region"
                    name="region"
                    value={formulario.region}
                    onChange={handleChange}
                    placeholder="Ej: Magallanes"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="descripcion">Descripción</Form.Label>
                  <Form.Control
                    id="descripcion"
                    name="descripcion"
                    value={formulario.descripcion}
                    onChange={handleChange}
                    placeholder="Ej: Acceso a Torres del Paine"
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
            <Card.Header as="h5">Destinos Registrados</Card.Header>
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
                      <th>Región</th>
                      <th>Descripción</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {destinos.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center text-muted">
                          No hay destinos registrados.
                        </td>
                      </tr>
                    ) : (
                      destinos.map((destino) => (
                        <tr key={destino.id}>
                          <td>{destino.id}</td>
                          <td>{destino.nombre}</td>
                          <td>{destino.region || destino.pais || '-'}</td>
                          <td>{destino.descripcion || '-'}</td>
                          <td>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleEliminar(destino.id)}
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