
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginForm from "./components/LoginForm";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import DashboardLayout from "./pages/DashboardLayout";
import EventList from "./components/EventList";
import CreateEvent from "./pages/CreateEvent";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingPageBuilder from "./pages/LandingPageBuilder";
import RegistrationFormBuilder from "./pages/RegistrationFormBuilder";
import PublicEvent from "./pages/PublicEvent";
import Participants from "./pages/Participants";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/signup" element={<Signup />} />

        {/* Public event page - no login required */}
        <Route path="/event/:slug" element={<PublicEvent />} />

        {/* Organizer dashboard - login required */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="events" element={<EventList />} />
          <Route path="events/new" element={<CreateEvent />} />
          <Route
            path="events/:eventId/builder"
            element={<LandingPageBuilder />}
          />
          <Route
            path="events/:eventId/registration-builder"
            element={<RegistrationFormBuilder />}
          />
          <Route
            path="events/:eventId/participants"
            element={<Participants />}
          />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
