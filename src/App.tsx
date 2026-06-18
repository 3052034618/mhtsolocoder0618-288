import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Login from "@/pages/Login";
import MyCard from "@/pages/MyCard";
import CardCreate from "@/pages/CardCreate";
import CardView from "@/pages/CardView";
import Contacts from "@/pages/Contacts";
import ContactDetail from "@/pages/ContactDetail";
import ContactEdit from "@/pages/ContactEdit";
import Reminders from "@/pages/Reminders";
import ImportContacts from "@/pages/ImportContacts";
import ScanPage from "@/pages/ScanPage";
import { Navigation } from "@/components/Navigation";
import { useAppStore } from "@/store";
import { initializeMockData } from "@/utils/mockData";

function AuthGuard({ children }: { children: React.ReactNode }) {
  const user = useAppStore((state) => state.user);
  const navigate = useNavigate();
  const location = useLocation();
  const init = useAppStore((state) => state.init);

  useEffect(() => {
    if (!user && location.pathname !== "/login") {
      navigate("/login", { replace: true });
    } else if (user) {
      initializeMockData(user.id);
      init();
    }
  }, [user, location.pathname, navigate, init]);

  if (!user && location.pathname !== "/login") {
    return null;
  }

  return <>{children}</>;
}

function RouteGuard() {
  const user = useAppStore((state) => state.user);
  const myCard = useAppStore((state) => state.myCard);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (user && !myCard && location.pathname !== "/card/create" && location.pathname !== "/login") {
      navigate("/card/create", { replace: true });
    } else if (user && myCard && (location.pathname === "/" || location.pathname === "/login")) {
      navigate("/card/mine", { replace: true });
    }
  }, [user, myCard, location.pathname, navigate]);

  return null;
}

export default function App() {
  return (
    <Router>
      <RouteGuard />
      <Navigation />
      <main className="min-h-screen pt-0 md:pt-16 pb-20 md:pb-0">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/card/mine"
            element={
              <AuthGuard>
                <MyCard />
              </AuthGuard>
            }
          />
          <Route
            path="/card/create"
            element={
              <AuthGuard>
                <CardCreate />
              </AuthGuard>
            }
          />
          <Route
            path="/card/edit/:id"
            element={
              <AuthGuard>
                <CardCreate />
              </AuthGuard>
            }
          />
          <Route
            path="/card/view/:id"
            element={
              <AuthGuard>
                <CardView />
              </AuthGuard>
            }
          />
          <Route
            path="/contacts"
            element={
              <AuthGuard>
                <Contacts />
              </AuthGuard>
            }
          />
          <Route
            path="/contact/:id"
            element={
              <AuthGuard>
                <ContactDetail />
              </AuthGuard>
            }
          />
          <Route
            path="/contact/edit/:id"
            element={
              <AuthGuard>
                <ContactEdit />
              </AuthGuard>
            }
          />
          <Route
            path="/reminders"
            element={
              <AuthGuard>
                <Reminders />
              </AuthGuard>
            }
          />
          <Route
            path="/import"
            element={
              <AuthGuard>
                <ImportContacts />
              </AuthGuard>
            }
          />
          <Route
            path="/scan"
            element={
              <AuthGuard>
                <ScanPage />
              </AuthGuard>
            }
          />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </main>
    </Router>
  );
}
