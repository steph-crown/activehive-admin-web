import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { ErrorBoundary } from "@/components/error-boundary";
import { GuestOnly, RequireAdmin } from "@/features/access/components/guards";
import { Suspense, lazy } from "react";
import "./App.css";
import { BlockLoader } from "@/components/loader/block-loader";

const Login = lazy(() => import("@/app/(auth)/login/page"));
const ForgotPassword = lazy(() => import("@/app/(auth)/forgot-password/page"));
const Dashboard = lazy(() => import("@/app/dashboard/page"));
const Users = lazy(() => import("@/app/dashboard/users/page"));
const GymOwners = lazy(() => import("@/app/dashboard/gym-owners/page"));
const Gyms = lazy(() => import("@/app/dashboard/gyms/page"));
const GymDetail = lazy(() => import("@/app/dashboard/gyms/detail/page"));
const Locations = lazy(() => import("@/app/dashboard/locations/page"));
const Staff = lazy(() => import("@/app/dashboard/staff/page"));
const Members = lazy(() => import("@/app/dashboard/members/page"));
const Trainers = lazy(() => import("@/app/dashboard/trainers/page"));
const Subscriptions = lazy(() => import("@/app/dashboard/subscriptions/page"));
const SubscriptionPlans = lazy(
  () => import("@/app/dashboard/subscriptions/plans/page"),
);
const Challenges = lazy(() => import("@/app/dashboard/challenges/page"));
const Badges = lazy(() => import("@/app/dashboard/badges/page"));
const Leaderboards = lazy(() => import("@/app/dashboard/leaderboards/page"));
const SubscriptionDetail = lazy(() => import("@/app/dashboard/subscriptions/detail/page"));
const SubscriptionPlanDetail = lazy(
  () => import("@/app/dashboard/subscriptions/plans/detail/page"),
);
const Admins = lazy(() => import("@/app/dashboard/admins/page"));
const Profile = lazy(() => import("@/app/profile/page"));
const NotFound = lazy(() => import("@/app/not-found/page"));

function AppRoutes() {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary key={pathname}>
      <Suspense fallback={<BlockLoader />}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route element={<GuestOnly />}>
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
          </Route>

          <Route element={<RequireAdmin />}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/admins" element={<Admins />} />
            <Route path="/dashboard/users" element={<Users />} />
            <Route path="/dashboard/gym-owners" element={<GymOwners />} />
            <Route path="/dashboard/gyms" element={<Gyms />} />
            <Route path="/dashboard/gyms/:id" element={<GymDetail />} />
            <Route path="/dashboard/locations" element={<Locations />} />
            <Route path="/dashboard/staff" element={<Staff />} />
            <Route path="/dashboard/members" element={<Members />} />
            <Route path="/dashboard/trainers" element={<Trainers />} />
            <Route
              path="/dashboard/subscriptions/plans/:id"
              element={<SubscriptionPlanDetail />}
            />
            <Route
              path="/dashboard/subscriptions/plans"
              element={<SubscriptionPlans />}
            />
            <Route path="/dashboard/subscriptions/:id" element={<SubscriptionDetail />} />
            <Route path="/dashboard/subscriptions" element={<Subscriptions />} />
            <Route path="/dashboard/challenges" element={<Challenges />} />
            <Route path="/dashboard/badges" element={<Badges />} />
            <Route path="/dashboard/leaderboards" element={<Leaderboards />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

export default App;
