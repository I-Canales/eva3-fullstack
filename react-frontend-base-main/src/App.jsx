import { Container } from 'react-bootstrap';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import NavbarApp from './components/NavbarApp';
import InicioPage from './pages/InicioPage';
import DestinosPage from './pages/DestinosPage';
import ClientesPage from './pages/ClientesPage';

export default function App() {
  return (
    <BrowserRouter>
      <NavbarApp titulo="Nómada Austral" />
      <Container className="pb-5">
        <Routes>
          <Route path="/" element={<InicioPage />} />
          <Route path="/destinos" element={<DestinosPage />} />
          <Route path="/clientes" element={<ClientesPage />} />
          {/* Vistas de Jugador 3 (CU-03 y CU-04):
          <Route path="/paquetes" element={<PaquetesPage />} />
          <Route path="/reservas" element={<ReservasPage />} /> */}
        </Routes>
      </Container>
    </BrowserRouter>
  );
}