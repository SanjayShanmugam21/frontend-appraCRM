import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import useAuth from "./hooks/useAuth";
import withAuthorization from "./hoc/withAuthorization";
import MainLayout from "./components/layout/MainLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Leads from "./pages/Leads";
import AddLead from "./pages/AddLead";
import LeadDetails from "./pages/LeadDetails";
import Pipeline from "./pages/Pipeline";
import FollowUps from "./pages/FollowUps";
import TeamMembers from "./pages/TeamMembers";
import NotFound from "./pages/NotFound";

const PAGE_META = {
  "/": {
    title: "Dashboard",
    subtitle: "Overview of active leads, pipeline value, and follow-ups",
  },
  "/leads": {
    title: "Leads",
    subtitle: "Search, filter, and manage all active customer leads",
  },
  "/leads/new": {
    title: "Add Lead",
    subtitle: "Create a new enquiry and assign a team member",
  },
  "/pipeline": {
    title: "Pipeline",
    subtitle: "Track deals across every sales stage",
  },
  "/follow-ups": {
    title: "Follow-ups",
    subtitle: "Today's, overdue, and upcoming scheduled calls",
  },
  "/team-members": {
    title: "Team Members",
    subtitle: "Manage responsible persons for lead assignment",
  },
};

function LayoutShell() {
  const { pathname } = useLocation();
  const { admin, logout } = useAuth();
  const isLeadDetail =
    pathname.startsWith("/leads/") && pathname !== "/leads/new";
  const meta =
    PAGE_META[pathname] ||
    (isLeadDetail
      ? {
          title: "Lead Details",
          subtitle: "Profile, notes, follow-ups, and activity timeline",
        }
      : {
          title: "Appra CRM",
          subtitle: "Lead & Pipeline Management",
        });

  return (
    <MainLayout
      title={meta.title}
      subtitle={meta.subtitle}
      adminName={admin?.name || "Admin"}
      onLogout={logout}
    />
  );
}

// Higher-Order Component (HOC) protecting all private CRM routes
const ProtectedLayout = withAuthorization(LayoutShell);
const ProtectedDashboard = withAuthorization(Dashboard);
const ProtectedLeads = withAuthorization(Leads);
const ProtectedAddLead = withAuthorization(AddLead);
const ProtectedLeadDetails = withAuthorization(LeadDetails);
const ProtectedPipeline = withAuthorization(Pipeline);
const ProtectedFollowUps = withAuthorization(FollowUps);
const ProtectedTeamMembers = withAuthorization(TeamMembers);

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public route — redirects authenticated admins to / */}
          <Route path="/login" element={<Login />} />

          {/* Protected CRM routes wrapped with withAuthorization HOC */}
          <Route element={<ProtectedLayout />}>
            <Route path="/" element={<ProtectedDashboard />} />
            <Route path="/leads" element={<ProtectedLeads />} />
            <Route path="/leads/new" element={<ProtectedAddLead />} />
            <Route path="/leads/:id" element={<ProtectedLeadDetails />} />
            <Route path="/pipeline" element={<ProtectedPipeline />} />
            <Route path="/follow-ups" element={<ProtectedFollowUps />} />
            <Route path="/team-members" element={<ProtectedTeamMembers />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
