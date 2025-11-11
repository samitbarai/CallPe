import { Routes, Route, Navigate } from 'react-router-dom';
import { CallProvider } from './contexts/CallContext';
import { LoginPage } from './pages/LoginPage';
import { ContactsPage } from './pages/ContactsPage';
import { CallHistoryPage } from './pages/CallHistoryPage';
import { CallPage } from './pages/CallPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { IncomingCallBanner } from './components/IncomingCallBanner';

function App() {
  return (
    <CallProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          {/* Call route - full screen, no layout */}
          <Route path="/call/:callId" element={<CallPage />} />

          {/* App routes - with layout */}
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/contacts" replace />} />
            <Route path="/contacts" element={<ContactsPage />} />
            <Route path="/history" element={<CallHistoryPage />} />
          </Route>
        </Route>
      </Routes>

      {/* Incoming call banner - shows globally when there's an incoming call */}
      <IncomingCallBanner />
    </CallProvider>
  );
}

export default App;
