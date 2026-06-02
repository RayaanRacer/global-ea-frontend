import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/auth/Login";
import DashboardLayout from "./components/layouts/DashboardLayout";
import Dashboard from "./pages/dashboard/Dashboard";
import Rides from "./pages/dashboard/Rides";
import Riders from "./pages/dashboard/Riders";
import RiderCreate from "./pages/rider/RiderCreate";
import CreateRide from "./pages/rides/RideCreate";
import { ToastContainer } from "react-toastify";
import RideDetails from "./pages/rides/RideDetails";
import ProtectedRoute from "./guards/AuthGuard";

function App() {
  return (
    <BrowserRouter>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="rides/:id" element={<RideDetails />} />
            <Route path="rides" element={<Rides />} />
            <Route path="rides/create" element={<CreateRide />} />
            <Route path="riders" element={<Riders />} />
            <Route path="riders/create" element={<RiderCreate />} />
          </Route>
        </Route>
        <Route path="*" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
