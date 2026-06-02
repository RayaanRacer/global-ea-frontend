import { useEffect, useState } from "react";
import { Table, Spinner, Alert, Card, Badge, Button } from "react-bootstrap";
import {
  getRidesListService,
  dispatchRideService,
} from "../../services/RiderService";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AuthUser from "../../services/AdminService";

const Rides = () => {
  const [rides, setRides] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { user } = AuthUser();

  const fetchRides = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getRidesListService();

      setRides(response.data);
      setPagination(response.pagination);
    } catch (error) {
      setError(error?.response?.data?.message || "Failed to fetch rides");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRides();
  }, []);

  const getStatusVariant = (status) => {
    switch (status) {
      case "REQUESTED":
        return "warning";

      case "DISPATCHED":
        return "info";

      case "STARTED":
        return "primary";

      case "COMPLETED":
        return "success";

      case "CANCELLED":
        return "danger";

      default:
        return "secondary";
    }
  };

  const handleDispatch = async (rideId) => {
    try {
      const response = await dispatchRideService(rideId);
      toast.success(response.message || "Ride dispatched successfully");
      fetchRides();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to dispatch ride");
    }
  };

  const handleViewDetails = (rideId) => {
    navigate(`/dashboard/rides/${rideId}`);
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Rides</h2>

        {user?.role == "ADMIN" && (
          <Button onClick={() => navigate("/dashboard/rides/create")}>
            Add Rides
          </Button>
        )}
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card>
        <Card.Body>
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" />
            </div>
          ) : (
            <>
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>Ride ID</th>
                    <th>Rider ID</th>
                    <th>Pickup Address</th>
                    <th>Drop Address</th>
                    <th>Distance (KM)</th>
                    <th>Fare</th>
                    <th>Ride Type</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Requested At</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {rides.length > 0 ? (
                    rides.map((ride) => (
                      <tr key={ride.id}>
                        <td>#{ride.id}</td>

                        <td>{ride.riderId}</td>

                        <td>{ride.pickupAddress}</td>

                        <td>{ride.dropAddress}</td>

                        <td>{ride.distanceKm || "-"}</td>

                        <td>₹{ride.finalFare || ride.estimatedFare}</td>

                        <td>{ride.rideType}</td>

                        <td>
                          <div>{ride.paymentMethod}</div>

                          <small>{ride.paymentStatus}</small>
                        </td>

                        <td>
                          <Badge bg={getStatusVariant(ride.status)}>
                            {ride.status}
                          </Badge>
                        </td>

                        <td>{new Date(ride.requestedAt).toLocaleString()}</td>
                        <td>
                          {user?.role != "ADMIN" &&
                          ride.status === "REQUESTED" ? (
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => handleDispatch(ride.id)}
                            >
                              Dispatch
                            </Button>
                          ) : (
                            <Button
                              variant="outline-primary"
                              onClick={() => handleViewDetails(ride.id)}
                              size="sm"
                            >
                              View
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="10" className="text-center">
                        No rides found
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>

              {pagination && (
                <div className="d-flex justify-content-between mt-3">
                  <div>
                    Total Rides: <strong>{pagination.totalRecords}</strong>
                  </div>

                  <div>
                    Page {pagination.page} of {pagination.totalPages}
                  </div>
                </div>
              )}
            </>
          )}
        </Card.Body>
      </Card>
    </>
  );
};

export default Rides;
