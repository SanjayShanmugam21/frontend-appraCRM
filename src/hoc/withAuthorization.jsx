import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import Loader from "../components/common/Loader";

/**
 * Reusable Higher-Order Component (HOC) for protecting Admin-only CRM pages.
 *
 * Example:
 *   const ProtectedDashboard = withAuthorization(Dashboard);
 */
const withAuthorization = (WrappedComponent) => {
  function AuthorizedComponent(props) {
    const { isAuthenticated, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) {
      return <Loader fullScreen message="Verifying your session..." />;
    }

    if (!isAuthenticated) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <WrappedComponent {...props} />;
  }

  const wrappedName =
    WrappedComponent.displayName || WrappedComponent.name || "Component";
  AuthorizedComponent.displayName = `withAuthorization(${wrappedName})`;

  return AuthorizedComponent;
};

export default withAuthorization;
