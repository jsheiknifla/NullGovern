import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './components/ThemeProvider';
import { GlobalLayout } from './components/GlobalLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastContainer } from './components/ui/Toast';

// Auth pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';

// App pages
import { Dashboard } from './pages/Dashboard';
import { TeamMembersPage } from './pages/team/TeamMembersPage';
import { InternsPage } from './pages/interns/InternsPage';
import { UsersPage } from './pages/users/UsersPage';
import { RbacPage } from './pages/rbac/RbacPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { OrganizationsPage } from './pages/organizations/OrganizationsPage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { CompliancePage } from './pages/compliance/CompliancePage';

// Documents module
import { DocumentDashboardPage } from './pages/documents/DocumentDashboardPage';
import { DocumentListPage } from './pages/documents/DocumentListPage';
import { DocumentDetailPage } from './pages/documents/DocumentDetailPage';
import { DocumentUploadPage } from './pages/documents/DocumentUploadPage';
import { DocumentVersionsPage } from './pages/documents/DocumentVersionsPage';
import { DocumentEditPage } from './pages/documents/DocumentEditPage';
import { FolderExplorerPage } from './pages/documents/FolderExplorerPage';

// Audits module
import { AuditsPage } from './pages/audits/AuditsPage';
import { CreateAuditPage } from './pages/audits/CreateAuditPage';
import { EditAuditPage } from './pages/audits/EditAuditPage';
import { AuditDetailPage } from './pages/audits/AuditDetailPage';

// Risks module
import { RisksPage } from './pages/risks/RisksPage';
import { CreateRiskPage } from './pages/risks/CreateRiskPage';
import { EditRiskPage } from './pages/risks/EditRiskPage';
import { RiskDetailPage } from './pages/risks/RiskDetailPage';

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<GlobalLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/team" element={<TeamMembersPage />} />
              <Route path="/interns" element={<InternsPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/rbac" element={<RbacPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/documents" element={<DocumentDashboardPage />} />
              <Route path="/documents/list" element={<DocumentListPage />} />
              <Route path="/documents/upload" element={<DocumentUploadPage />} />
              <Route path="/documents/folders" element={<FolderExplorerPage />} />
              <Route path="/documents/:id" element={<DocumentDetailPage />} />
              <Route path="/documents/:id/edit" element={<DocumentEditPage />} />
              <Route path="/documents/:id/versions" element={<DocumentVersionsPage />} />
              <Route path="/organizations" element={<OrganizationsPage />} />
              <Route path="/compliance" element={<CompliancePage />} />
              
              {/* Audits */}
              <Route path="/audits" element={<AuditsPage />} />
              <Route path="/audits/new" element={<CreateAuditPage />} />
              <Route path="/audits/:id" element={<AuditDetailPage />} />
              <Route path="/audits/edit/:id" element={<EditAuditPage />} />

              {/* Risks */}
              <Route path="/risks" element={<RisksPage />} />
              <Route path="/risks/new" element={<CreateRiskPage />} />
              <Route path="/risks/:id" element={<RiskDetailPage />} />
              <Route path="/risks/:id/edit" element={<EditRiskPage />} />
              
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
