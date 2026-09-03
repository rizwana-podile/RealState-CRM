import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';

// Layout
import { AppLayout } from './layouts/AppLayout';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';

// Dashboards
import { AdminDashboard } from './pages/dashboards/AdminDashboard';
import { ManagerDashboard } from './pages/dashboards/ManagerDashboard';
import { AgentDashboard } from './pages/dashboards/AgentDashboard';
import { PropertyDashboard } from './pages/dashboards/PropertyDashboard';
import { FinanceDashboard } from './pages/dashboards/FinanceDashboard';
import { MarketingDashboard } from './pages/dashboards/MarketingDashboard';
import { SalesDashboard } from './pages/dashboards/SalesDashboard';
import { OperationsDashboard } from './pages/dashboards/OperationsDashboard';

// CRM Modules
import { LeadsPage } from './pages/leads/LeadsPage';
import { LeadDetailPage } from './pages/leads/LeadDetailPage';
import { CustomersPage } from './pages/customers/CustomersPage';
import { CustomerDetailPage } from './pages/customers/CustomerDetailPage';
import { PropertiesPage } from './pages/properties/PropertiesPage';
import { PropertyDetailPage } from './pages/properties/PropertyDetailPage';
import { DealsKanbanPage } from './pages/deals/DealsKanbanPage';
import { DealDetailPage } from './pages/deals/DealDetailPage';
import { AgentsPage } from './pages/agents/AgentsPage';
import { AgentDetailPage } from './pages/agents/AgentDetailPage';

// Activities
import { SiteVisitsPage } from './pages/activities/SiteVisitsPage';
import { FollowUpsPage } from './pages/activities/FollowUpsPage';
import { TasksPage } from './pages/activities/TasksPage';
import { CalendarPage } from './pages/calendar/CalendarPage';
import { CommunicationsPage } from './pages/communications/CommunicationsPage';
import { DocumentsPage } from './pages/documents/DocumentsPage';
import { PaymentsPage } from './pages/finance/PaymentsPage';
import { ReportsPage } from './pages/reports/ReportsPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Protected Route Guard
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white text-xs font-bold">
        Loading EstateFlow CRM...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role) && user?.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Dynamic Dashboard Home Redirect
const RoleHomeRedirect = () => {
  const { user } = useAuth();
  const role = user?.role;

  if (role === 'ADMIN') return <Navigate to="/dashboards/admin" replace />;
  if (role === 'MANAGER') return <Navigate to="/dashboards/manager" replace />;
  if (role === 'AGENT') return <Navigate to="/dashboards/agent" replace />;
  if (role === 'FINANCE') return <Navigate to="/dashboards/finance" replace />;
  if (role === 'MARKETING') return <Navigate to="/dashboards/marketing" replace />;
  if (role === 'PROPERTY_MANAGER') return <Navigate to="/dashboards/property" replace />;
  return <Navigate to="/dashboards/admin" replace />;
};

export const App = () => {
  return (
    <ThemeProvider>
      <NotificationProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Auth Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Protected App Routes */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<RoleHomeRedirect />} />

                {/* Dashboards */}
                <Route path="dashboards/admin" element={<AdminDashboard />} />
                <Route path="dashboards/manager" element={<ManagerDashboard />} />
                <Route path="dashboards/agent" element={<AgentDashboard />} />
                <Route path="dashboards/property" element={<PropertyDashboard />} />
                <Route path="dashboards/finance" element={<FinanceDashboard />} />
                <Route path="dashboards/marketing" element={<MarketingDashboard />} />
                <Route path="dashboards/sales" element={<SalesDashboard />} />
                <Route path="dashboards/operations" element={<OperationsDashboard />} />

                {/* CRM Core */}
                <Route path="leads" element={<LeadsPage />} />
                <Route path="leads/:id" element={<LeadDetailPage />} />
                <Route path="customers" element={<CustomersPage />} />
                <Route path="customers/:id" element={<CustomerDetailPage />} />
                <Route path="properties" element={<PropertiesPage />} />
                <Route path="properties/:id" element={<PropertyDetailPage />} />
                <Route path="deals" element={<DealsKanbanPage />} />
                <Route path="deals/:id" element={<DealDetailPage />} />
                <Route path="agents" element={<AgentsPage />} />
                <Route path="agents/:id" element={<AgentDetailPage />} />

                {/* Activities */}
                <Route path="activities/site-visits" element={<SiteVisitsPage />} />
                <Route path="activities/follow-ups" element={<FollowUpsPage />} />
                <Route path="activities/tasks" element={<TasksPage />} />
                <Route path="calendar" element={<CalendarPage />} />
                <Route path="communications" element={<CommunicationsPage />} />

                {/* Management & Finance */}
                <Route path="documents" element={<DocumentsPage />} />
                <Route path="finance/payments" element={<PaymentsPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              {/* 404 Catch-All */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </NotificationProvider>
    </ThemeProvider>
  );
};

export default App;