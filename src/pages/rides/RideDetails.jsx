import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from "react-leaflet";
import L from "leaflet";
import { socket } from "../../socket.js";

import {
  completeRideService,
  getRidesByIdService,
} from "../../services/RiderService";

import "leaflet/dist/leaflet.css";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { Button } from "react-bootstrap";
import AuthUser from "../../services/AdminService";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const pickupIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
  iconSize: [32, 32],
});

const dropIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
  iconSize: [32, 32],
});

const vehicleIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png",
  iconSize: [32, 32],
});

export default function RideTracking() {
  const [rideData, setRideData] = useState(null);
  const { user } = AuthUser();
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const { id } = useParams();

  const fetchRide = async () => {
    try {
      const response = await getRidesByIdService(id);

      if (response?.success) {
        setRideData(response.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteRide = async () => {
    // Implement complete ride logic here
    try {
      const response = await completeRideService(id);
      toast.success(response.message || "Ride completed successfully");
      navigate("/dashboard/rides");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to complete ride");
    }
  };

  useEffect(() => {
    fetchRide();

    const interval = setInterval(fetchRide, 5000);

    return () => clearInterval(interval);
  }, [id]);

  useEffect(() => {
    if (!id) return;

    const handleLocationUpdate = (data) => {
      if (Number(data.rideId) !== Number(id)) {
        return;
      }

      setRideData((prev) => {
        if (!prev) return prev;

        const newLog = {
          id: Date.now(),
          rideId: data.rideId,
          latitude: String(data.latitude),
          longitude: String(data.longitude),
          speed: String(data.speed || 0),
          heading: String(data.heading || 0),
          recordedAt: data.timestamp,
        };

        return {
          ...prev,

          locationLogs: [...prev.locationLogs, newLog],

          routeCoordinates: [
            ...prev.routeCoordinates,
            {
              latitude: Number(data.latitude),
              longitude: Number(data.longitude),
            },
          ],

          totalLocationPoints: prev.totalLocationPoints + 1,
        };
      });
    };

    socket.on("ride:location", handleLocationUpdate);

    return () => {
      socket.off("ride:location", handleLocationUpdate);
    };
  }, [id]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!rideData) {
    return <div>Ride not found</div>;
  }

  const ride = rideData.ride;

  const pickupPosition = [
    Number(ride.pickupLatitude),
    Number(ride.pickupLongitude),
  ];

  const dropPosition = [Number(ride.dropLatitude), Number(ride.dropLongitude)];

  const polylinePositions = rideData.routeCoordinates.map((point) => [
    point.latitude,
    point.longitude,
  ]);

  const currentLocation =
    rideData.locationLogs[rideData.locationLogs.length - 1];

  const currentPosition = currentLocation
    ? [Number(currentLocation.latitude), Number(currentLocation.longitude)]
    : pickupPosition;

  return (
    <div className="container-fluid">
      <div className="row">
        {/* MAP */}
        <div className="col-md-8">
          <MapContainer
            center={pickupPosition}
            zoom={14}
            style={{
              height: "80vh",
              width: "100%",
            }}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Pickup */}
            <Marker position={pickupPosition} icon={pickupIcon}>
              <Popup>
                <strong>Pickup</strong>
                <br />
                {ride.pickupAddress}
              </Popup>
            </Marker>

            {/* Drop */}
            <Marker position={dropPosition} icon={dropIcon}>
              <Popup>
                <strong>Drop</strong>
                <br />
                {ride.dropAddress}
              </Popup>
            </Marker>

            {/* Current Vehicle */}
            <Marker position={currentPosition} icon={vehicleIcon}>
              <Popup>
                <strong>Current Driver Location</strong>
                <br />
                Speed: {currentLocation?.speed || 0} km/h
              </Popup>
            </Marker>

            {/* Route */}
            <Polyline positions={polylinePositions} />
          </MapContainer>
        </div>

        {/* DETAILS */}
        <div className="col-md-4">
          <div className="card">
            <div className="card-body">
              <h4>Ride #{ride.id}</h4>

              <p>
                <strong>Status:</strong> {ride.status}
              </p>

              <p>
                <strong>Ride Type:</strong> {ride.rideType}
              </p>

              <p>
                <strong>Distance:</strong> {ride.distanceKm} km
              </p>

              <p>
                <strong>Fare:</strong> ₹{ride.estimatedFare}
              </p>

              <p>
                <strong>Payment:</strong> {ride.paymentMethod}
              </p>

              <p>
                <strong>Location Points:</strong> {rideData.totalLocationPoints}
              </p>

              <hr />

              <h5>Current Position</h5>

              <p>
                <strong>Latitude:</strong> {currentLocation?.latitude}
              </p>

              <p>
                <strong>Longitude:</strong> {currentLocation?.longitude}
              </p>

              <p>
                <strong>Speed:</strong> {currentLocation?.speed} km/h
              </p>

              <p>
                <strong>Last Updated:</strong> {currentLocation?.recordedAt}
              </p>
              {user?.role != "ADMIN" && ride.status !== "COMPLETED" ? (
                <p>
                  {" "}
                  <Button variant="success" onClick={handleCompleteRide}>
                    Complete Ride
                  </Button>
                </p>
              ) : (
                <></>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
