import { Container, Row, Col, Nav, Navbar, Button } from "react-bootstrap";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import AuthUser from "../../services/AdminService";

const DashboardLayout = () => {
  const navigate = useNavigate();
  const { user, logout } = AuthUser();

  const handleLogout = () => {
    logout();

    navigate("/login", { replace: true });
  };

  return (
    <Container fluid className="vh-100 p-0">
      <Row className="g-0 h-100">
        {/* Sidebar */}
        <Col md={2} className="bg-dark text-white">
          <div className="p-3">
            <h4 className="text-center mb-4">
              {user?.role == "ADMIN" ? "Admin" : "Rider"} Panel
            </h4>

            <Nav className="flex-column">
              <Nav.Link
                as={NavLink}
                to="/dashboard"
                className="text-white mb-2"
              >
                Dashboard
              </Nav.Link>

              <Nav.Link
                as={NavLink}
                to="/dashboard/rides"
                className="text-white mb-2"
              >
                Rides
              </Nav.Link>

              {user?.role == "ADMIN" && (
                <Nav.Link
                  as={NavLink}
                  to="/dashboard/riders"
                  className="text-white mb-2"
                >
                  Riders
                </Nav.Link>
              )}
            </Nav>
          </div>
        </Col>

        {/* Main Content */}
        <Col md={10}>
          <Navbar
            bg="light"
            className="border-bottom px-4 d-flex justify-content-between"
          >
            <Navbar.Brand>
              Ride Management System | Hi{" "}
              {user?.role == "ADMIN" ? "Admin" : user?.name} !
            </Navbar.Brand>

            <Button variant="outline-danger" onClick={handleLogout}>
              Logout
            </Button>
          </Navbar>

          <div className="p-4">
            <Outlet />
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default DashboardLayout;
