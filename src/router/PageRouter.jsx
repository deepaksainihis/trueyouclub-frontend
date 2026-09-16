import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Seminar from '../pages/Seminar';
import News from '../pages/News';
import Contact from '../pages/Contact';
import OurHeroes from '../pages/OurHeroes';
import NewsDetail from '../pages/NewsDetail';
import Home from '../pages/Home';
import Dashboard from '../pages/Dashboard';
import ProfileSetting from '../pages/ProfileSetting';
import Education from '../pages/Education';
import EducationDetail from '../pages/EducationDetail';
import Categories from '../pages/Categories';
import Volunteer from '../pages/Volunteer';
import EventHistory from '../pages/EventHistory';
import Requests from '../pages/Requests';
import Webinar from '../pages/Webinar';
import Notifications from '../pages/Notifications';
import Rewards from '../pages/Rewards';
import RewardsStore from '../pages/Gamification/RewardsStore';
import Community from '../pages/Community';
import ChatRoom from '../pages/ChatRoom';
import Protected from '../util/Protected';
import AuthRouter from '../util/AuthRouter';
import PageNotFound from '../pages/PageNotFound';
import Register from '../pages/Register';
import Login from '../pages/Login';
import ForgotPassword from '../pages/ForgotPassword';
import ResetNewPassword from '../pages/ResetNewPassword';
import VerifyEmail from '../pages/VerifyEmail';
import PaymentSuccess from '../pages/PaymentSuccess';
import PaymentFailed from '../pages/PaymentFailed';
import GuestUser from '../pages/GuestUser';
import SeminarTicket from '../pages/SeminarTicket';
import OurHeroesDetail from '../pages/OurHeroesDetail';
import { HelperFunction } from '../../src/util/Helper';
import MainPage from '../pages/MainPage';

export default function PageRouter() {
  const location = useLocation();
  const { responseData } = useSelector((state) => state.auth);
  const [userRole, setUserRole] = useState(null);
  const { getlocalStorageData } = HelperFunction();

  // Update userRole whenever the route changes
  useEffect(() => {
    const role = getlocalStorageData().role;
    setUserRole(role);
  }, [responseData]); // Listen to route changes

  return (
    <>
      <Routes>
        <Route element={<Home />} path="/home" />
        <Route element={<MainPage />} path="/main-page" />
        <Route element={<Home />} path="/" />
        <Route element={<Seminar />} path="/seminar" />
        <Route element={<Categories />} path="/education" />
        <Route element={<Education />} path="/education/:slug" />
        <Route element={<EducationDetail />} path="/education-details/:slug" />
        <Route element={<News />} path="/news" />
        {/* <Route element={<OurHeroes />} path="/our-heroes" /> */}

        <Route element={<Contact />} path="/contactus" />
        <Route element={<NewsDetail />} path="/news/details/:slug" />
        {/* <Route element={<OurHeroesDetail />} path="/our-heroes/details/:slug" /> */}

        <Route element={<PaymentSuccess />} path="/paymentsuccess" />
        <Route element={<PaymentFailed />} path="/paymentfailed" />
        <Route element={<GuestUser />} path="/guestuser" />
        <Route element={<SeminarTicket />} path="/seminar-ticket/:email/:token" />

        <Route element={<AuthRouter />}>
          <Route element={<Register />} path="/register" />
          <Route element={<Login />} path="/login" />
          <Route element={<ForgotPassword />} path="/forgotpassword" />
          <Route element={<ResetNewPassword />} path="/reset-password/:token" />
          <Route element={<VerifyEmail />} path="/email/verify/:id/:hash" />
        </Route>

        {/* <Route element={<Protected />}> */}
        {userRole === 3 ? (
          <>
            <Route element={<Volunteer />} path="/dashboard" />
            <Route element={<Requests />} path="/requests" />
            <Route element={<EventHistory />} path="/event-history" />
          </>
        ) : (
          <>
            <Route element={<Dashboard />} path="/dashboard" />
            <Route element={<Webinar />} path="/webinar" />
            <Route element={<Rewards />} path="/rewards" />
            <Route element={<RewardsStore />} path="/rewards-store" />
            <Route element={<Community />} path="/community" />
            <Route element={<ChatRoom />} path="/community/:roomId" />
          </>
        )}
        <Route element={<Notifications />} path="/notifications" />
        <Route element={<ProfileSetting />} path="/profilesetting" />
        {/* </Route> */}

        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </>
  );
}
