import { Button, Card, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function InicioPage() {
  return (
    <Row className="justify-content-center mt-4">
      <Col md={8}>
        <Card className="shadow-sm">
          <Card.Body className="p-4">
            <Card.Title as="h2">Nómada Austral — Panel de Gestión</Card.Title>
            <Card.Text className="text-muted mb-4">
              Aplicación frontend en React conectada a la API REST de Spring Boot en el
              puerto 8081. Selecciona un módulo para administrar los registros.
            </Card.Text>
            <div className="d-flex flex-wrap gap-2">
              <Button as={Link} to="/destinos" variant="primary">
                Gestión de Destinos (CU-01)
              </Button>
              <Button as={Link} to="/clientes" variant="outline-primary">
                Registro de Pasajeros (CU-02)
              </Button>
            </div>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}