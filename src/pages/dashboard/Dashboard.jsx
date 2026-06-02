import { useEffect, useState } from "react";
import {
  Card,
  Row,
  Col,
  Table,
  Spinner,
  Badge,
  Container,
} from "react-bootstrap";
import { socket } from "../../socket";
import { getDashboardStatsService } from "../../services/AdminService";

const Dashboard = () => {
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    totalRides: 0,
    currentActiveRides: 0,
    completedRides: 0,
    pendingRides: 0,
  });

  const [pendingRides, setPendingRides] = useState([]);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);

      const response = await getDashboardStatsService();

      if (response?.success) {
        const { counters, pendingRides } = response.data;

        setStats(counters);
        setPendingRides(pendingRides || []);
      }
    } catch (error) {
      console.error("Dashboard Stats Error:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchDashboardStats();

    // Join admin room immediately if already connected
    if (socket.connected) {
      socket.emit("join-admin");
    }

    socket.on("connect", () => {
      console.log("Connected:", socket.id);
      socket.emit("join-admin");
    });

    socket.on("ride:dispatched", (data) => {
      console.log("Dispatch event:", data);
      fetchDashboardStats();
    });

    socket.on("ride:completed", (data) => {
      console.log("Completion event:", data);
      fetchDashboardStats();
    });

    socket.on("ride:created", (data) => {
      console.log("Creation event:", data);
      fetchDashboardStats();
    });

    return () => {
      socket.off("connect");
      socket.off("ride:dispatched");
      socket.off("ride:completed");
      socket.off("ride:created");
    };
  }, []);

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" />
      </div>
    );
  }

  return (
    <Container fluid>
      <h2 className="mb-4">Dashboard</h2>

      {/* Stats Cards */}
      <Row className="g-4 mb-4">
        <Col md={3}>
          <Card className="shadow-sm">
            <Card.Body>
              <h2>{stats.totalRides}</h2>
              <p className="mb-0 text-muted">Total Rides</p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3}>
          <Card className="shadow-sm">
            <Card.Body>
              <h2>{stats.pendingRides}</h2>
              <p className="mb-0 text-muted">Pending Rides</p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3}>
          <Card className="shadow-sm">
            <Card.Body>
              <h2>{stats.currentActiveRides}</h2>
              <p className="mb-0 text-muted">Active Rides</p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3}>
          <Card className="shadow-sm">
            <Card.Body>
              <h2>{stats.completedRides}</h2>
              <p className="mb-0 text-muted">Completed Rides</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Pending Rides Table */}
      <Card className="shadow-sm">
        <Card.Header>
          <h5 className="mb-0">Pending Rides ({pendingRides.length})</h5>
        </Card.Header>

        <Card.Body>
          {pendingRides.length === 0 ? (
            <div className="text-center py-4">No pending rides found.</div>
          ) : (
            <Table responsive bordered hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Ride ID</th>
                  <th>Rider</th>
                  <th>Pickup Address</th>
                  <th>Drop Address</th>
                  <th>Fare</th>
                  <th>Requested At</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {pendingRides.map((ride, index) => (
                  <tr key={ride.rideId}>
                    <td>{index + 1}</td>

                    <td>{ride.rideId}</td>

                    <td>{ride.riderName}</td>

                    <td
                      style={{
                        maxWidth: "250px",
                        wordBreak: "break-word",
                      }}
                    >
                      {ride.pickupAddress}
                    </td>

                    <td
                      style={{
                        maxWidth: "250px",
                        wordBreak: "break-word",
                      }}
                    >
                      {ride.dropAddress}
                    </td>

                    <td>₹{ride.estimatedFare}</td>

                    <td>{new Date(ride.requestedAt).toLocaleString()}</td>

                    <td>
                      <Badge bg="warning">{ride.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Dashboard;
