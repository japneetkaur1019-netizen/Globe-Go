import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout.jsx';
import NotFound from './pages/NotFound.jsx';
import Home from './pages/Home.jsx';
import Dashboard from './pages/Dashboard.jsx';
import TravelPreferences from './pages/TravelPreferences.jsx';
import TravelStatsAchievements from './pages/TravelStatsAchievements.jsx';
import Profile from './pages/profile/Profile.jsx';
import AuthPage from './pages/auth/AuthPage.jsx';
import { useAuth } from './context/AuthContext.jsx';

// Discovery, Wishlist & Group
import Explore from './pages/Explore/Explore.jsx';
import Wishlist from './pages/wishlist/Wishlist.jsx';
import GroupPlannerLayout from './pages/group/GroupPlannerLayout.jsx';
import GroupOverview from './pages/group/GroupOverview.jsx';
import GroupBudget from './pages/group/GroupBudget.jsx';
import GroupExpenses from './pages/group/GroupExpenses.jsx';
import GroupItinerary from './pages/group/GroupItinerary.jsx';
import GroupPolls from './pages/group/GroupPolls.jsx';

// Flight Booking Flow
const FlightSearch = lazy(() => import('./features/flights/pages/FlightSearch.jsx'));
const FlightResults = lazy(() => import('./features/flights/pages/FlightResults.jsx'));
const SavedFlights = lazy(() => import('./features/flights/pages/SavedFlights.jsx'));
const PassengerDetails = lazy(() => import('./features/flights/pages/PassengerDetails.jsx'));
const SeatSelection = lazy(() => import('./features/flights/pages/SeatSelection.jsx'));
const Payment = lazy(() => import('./features/flights/pages/Payment.jsx'));
const BookingConfirmation = lazy(() => import('./features/flights/pages/BookingConfirmation.jsx'));
import FlightLayout from './features/flights/routes/FlightLayout.jsx';
import RequireBooking from './features/flights/routes/RequireBooking.jsx';
export default function App() {
  const { isAuthenticated } = useAuth();
  return (
    <Suspense fallback={<div className="route-loading" role="status">Loading flight page…</div>}>
    <Routes>
      <Route element={<AppLayout />}>
          {/* Core App Routes */}
          <Route index element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/preferences" element={<TravelPreferences />} />
          <Route path="/stats" element={<TravelStatsAchievements />} />

          <Route path="/login" element={isAuthenticated ? <Navigate to="/profile" replace /> : <AuthPage mode="login" />} />
          <Route path="/signup" element={isAuthenticated ? <Navigate to="/profile" replace /> : <AuthPage mode="signup" />} />
          <Route path="/profile" element={isAuthenticated ? <Profile /> : <Navigate to="/login" replace />} />

          {/* Discovery & Wishlist */}
          <Route path="/explore" element={<Explore />} />
          <Route path="/destinations" element={<Explore />} />
          <Route path="/wishlist" element={<Wishlist />} />

          {/* Group Travel & Budget Tracking (Nested Routes) */}
          <Route path="/group" element={<GroupPlannerLayout />}>
            <Route index element={<Navigate to="overview" replace />} />
            <Route path="overview" element={<GroupOverview />} />
            <Route path="budget" element={<GroupBudget />} />
            <Route path="expenses" element={<GroupExpenses />} />
            <Route path="itinerary" element={<GroupItinerary />} />
            <Route path="polls" element={<GroupPolls />} />
          </Route>
          <Route path="/budget" element={<Navigate to="/group/budget" replace />} />

          {/* Full Flight Booking Flow */}
         <Route path="/flights" element={<FlightLayout />}>
            <Route index element={<FlightSearch />} />
            <Route path="watchlist" element={<SavedFlights />} />
            <Route element={<RequireBooking need="search" />}>
              <Route path="results" element={<FlightResults />} />
            </Route>
            <Route element={<RequireBooking need="flight" />}>
              <Route path="passengers" element={<PassengerDetails />} />
            </Route>
            <Route element={<RequireBooking need="passengers" />}>
              <Route path="seats" element={<SeatSelection />} />
              <Route path="payment" element={<Payment />} />
            </Route>
            <Route element={<RequireBooking need="confirmation" />}>
              <Route path="confirmation" element={<BookingConfirmation />} />
              <Route path="confirmation/:reference" element={<BookingConfirmation />} />
              <Route path="summary" element={<BookingConfirmation />} />
            </Route>
          </Route>


          {/* Catch-all fallback */}
          <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
    </Suspense>
  );
}
