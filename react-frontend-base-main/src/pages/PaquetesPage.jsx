import { useEffect, useState } from 'react';
import { Container, Table, Form, Button, Spinner, Alert, Row, Col } from 'react-bootstrap';
import { listarPaquetes, crearPaquete } from '../api/paquetesService';
import { listarDestinos } from '../api/destinosService';

const formVacio = { titulo: '', dias: '', precioPorPersona: '', cuposDisponibles: '', destinoId: '' };

export default function PaquetesPage() {
  const [paquetes, setPaquetes] = useState([]);
  const [destinos, setDestinos] = useState([]);
  const [form, setForm] = useState(formVacio);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = async () => {
    try {
      setCargando(true);
      const [resPaq, resDest] = await Promise.all([listarPaquetes(), listarDestinos()]);
      setPaquetes(resPaq.data);
      setDestinos(resDest.data);
    } catch (e) {
        setError(e.message || 'No se pudieron cargar los datos');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await crearPaquete({
        titulo: form.titulo,
        dias: Number(form.dias),
        precioPorPersona: Number(form.precioPorPersona),
        cuposDisponibles: Number(form.cuposDisponibles),
        destino: { id: Number(form.destinoId) },
      });
      setForm(formVacio);
      cargar();
    } catch (err) {
      setError(err.message || 'Error al crear el paquete');
    }
  };

  return (
    <Container className="mt-4">
      <h2>Paquetes turísticos</h2>
      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}

      <Form onSubmit={handleSubmit} className="mb-4">
        <Row className="g-2">
          <Col md={3}>
            <Form.Control name="titulo" placeholder="Título" value={form.titulo} onChange={handleChange} required />
          </Col>
          <Col md={1}>
            <Form.Control name="dias" type="number" placeholder="Días" value={form.dias} onChange={handleChange} required />
          </Col>
          <Col md={2}>
            <Form.Control name="precioPorPersona" type="number" placeholder="Precio por persona" value={form.precioPorPersona} onChange={handleChange} required />
          </Col>
          <Col md={2}>
            <Form.Control name="cuposDisponibles" type="number" placeholder="Cupos disponibles" value={form.cuposDisponibles} onChange={handleChange} required />
          </Col>
          <Col md={2}>
            <Form.Select name="destinoId" value={form.destinoId} onChange={handleChange} required>
              <option value="">Selecciona destino</option>
              {destinos.map((d) => (
                <option key={d.id} value={d.id}>{d.ciudad}</option>
              ))}
            </Form.Select>
          </Col>
          <Col md={2}>
            <Button type="submit" className="w-100">Crear</Button>
          </Col>
        </Row>
      </Form>

      {cargando ? <Spinner animation="border" /> : (
        <Table striped bordered hover responsive>
          <thead>
            <tr><th>ID</th><th>Título</th><th>Destino</th><th>Días</th><th>Precio por persona</th><th>Cupos</th></tr>
          </thead>
          <tbody>
            {paquetes.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.titulo}</td>
                <td>{p.destino?.ciudad}</td>
                <td>{p.dias}</td>
                <td>{p.precioPorPersona}</td>
                <td>{p.cuposDisponibles}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
}