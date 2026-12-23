import { useState, useCallback } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import MobileNavigation from "./MobileNavigation";

function MainLayout({ title, subtitle, adminName, onLogout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleOpenSidebar = useCallback(() => setSidebarOpen(true), []);
  const handleCloseSidebar = useCallback(() => setSidebarOpen(false), []);

  return (
    <div className="crm-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={handleCloseSidebar}
        onLogout={onLogout}
      />

      <div className="crm-main">
        <Header
          title={title}
          subtitle={subtitle}
          adminName={adminName}
          onMenuClick={handleOpenSidebar}
        />

        <main className="crm-content">
          {children || <Outlet />}
        </main>
      </div>

      <MobileNavigation />
    </div>
  );
}

export default MainLayout;
