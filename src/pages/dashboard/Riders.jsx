import { useEffect, useState } from "react";
import { Table, Button, Spinner, Alert, Badge, Card } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { getRidersService } from "../../services/AdminService";

const Riders = () => {
  const navigate = useNavigate();

  const [riders, setRiders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRiders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getRidersService();

      setRiders(response.data);
      setPagination(response.pagination);
    } catch (error) {
      setError(error?.response?.data?.message || "Failed to fetch riders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiders();
  }, []);

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Riders</h2>

        <Button onClick={() => navigate("/dashboard/riders/create")}>
          Add Rider
        </Button>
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
                    <th>#</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Created At</th>
                  </tr>
                </thead>

                <tbody>
                  {riders.length > 0 ? (
                    riders.map((rider, index) => (
                      <tr key={rider.id}>
                        <td>{index + 1}</td>

                        <td>
                          {rider.firstName} {rider.lastName}
                        </td>

                        <td>{rider.email}</td>

                        <td>{rider.phone}</td>

                        <td>
                          <Badge
                            bg={
                              rider.status === "ACTIVE"
                                ? "success"
                                : "secondary"
                            }
                          >
                            {rider.status}
                          </Badge>
                        </td>

                        <td>
                          {new Date(rider.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center">
                        No riders found
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>

              {pagination && (
                <div className="d-flex justify-content-between mt-3">
                  <div>
                    Total Riders: <strong>{pagination.totalRecords}</strong>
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

export default Riders;
