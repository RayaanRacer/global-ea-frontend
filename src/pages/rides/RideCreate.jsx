import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Card, Form, Row, Col, Button, Spinner, Alert } from "react-bootstrap";

import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";

import { createRideService } from "../../services/RiderService";
import { getRidersService } from "../../services/AdminService";
import { useNavigate } from "react-router-dom";

const LocationPicker = ({ onSelect }) => {
  useMapEvents({
    click: async (e) => {
      const { lat, lng } = e.latlng;

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
        );

        const data = await response.json();

        onSelect({
          latitude: lat,
          longitude: lng,
          address: data.display_name,
        });
      } catch (error) {
        console.error(error);
      }
    },
  });

  return null;
};

const CreateRide = () => {
  const [loading, setLoading] = useState(false);
  const [riders, setRiders] = useState([]);
  const [success, setSuccess] = useState("");

  const [pickup, setPickup] = useState(null);
  const [drop, setDrop] = useState(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    fetchRiders();
  }, []);

  const fetchRiders = async () => {
    try {
      const response = await getRidersService();

      setRiders(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      await createRideService({
        ...data,

        pickupAddress: pickup.address,
        pickupLatitude: pickup.latitude,
        pickupLongitude: pickup.longitude,

        dropAddress: drop.address,
        dropLatitude: drop.latitude,
        dropLongitude: drop.longitude,
      });

      setSuccess("Ride created successfully");
      setTimeout(() => {
        navigate("/dashboard/rides");
      }, 2000);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <Card.Body>
        <h3 className="mb-4">Create Ride</h3>

        {success && <Alert variant="success">{success}</Alert>}

        <Form onSubmit={handleSubmit(onSubmit)}>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Rider</Form.Label>

                <Form.Select
                  {...register("riderId", {
                    required: true,
                  })}
                >
                  <option value="">Select Rider</option>

                  {riders.map((rider) => (
                    <option key={rider.id} value={rider.id}>
                      {rider.firstName} {rider.lastName}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Distance (KM)</Form.Label>

                <Form.Control
                  type="number"
                  step="0.01"
                  {...register("distanceKm")}
                />
              </Form.Group>
            </Col>

            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Estimated Fare</Form.Label>

                <Form.Control type="number" {...register("estimatedFare")} />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Ride Type</Form.Label>

                <Form.Select {...register("rideType")}>
                  <option value="STANDARD">STANDARD</option>

                  <option value="PREMIUM">PREMIUM</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Payment Method</Form.Label>

                <Form.Select {...register("paymentMethod")}>
                  <option value="CASH">CASH</option>

                  <option value="UPI">UPI</option>

                  <option value="ONLINE">ONLINE</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <h5 className="mt-4">Pickup Location</h5>

          {pickup && <Alert variant="info">{pickup.address}</Alert>}

          <MapContainer
            center={[26.8467, 80.9462]}
            zoom={13}
            style={{
              height: "300px",
              marginBottom: "20px",
            }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

            <LocationPicker onSelect={setPickup} />

            {pickup && (
              <Marker position={[pickup.latitude, pickup.longitude]} />
            )}
          </MapContainer>

          <h5>Drop Location</h5>

          {drop && <Alert variant="warning">{drop.address}</Alert>}

          <MapContainer
            center={[26.8467, 80.9462]}
            zoom={13}
            style={{
              height: "300px",
              marginBottom: "20px",
            }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

            <LocationPicker onSelect={setDrop} />

            {drop && <Marker position={[drop.latitude, drop.longitude]} />}
          </MapContainer>

          <Button type="submit" disabled={loading || !pickup || !drop}>
            {loading ? <Spinner size="sm" /> : "Create Ride"}
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default CreateRide;
