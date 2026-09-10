import React, { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import './App.css';
import Userlayout from "./layout/userlayout";
import AdminLayout from "./layout/adminlayout";

// Lazy-loaded routes for production code-splitting
const Login = lazy(() => import("./pages/user/login"));
const Register = lazy(() => import('./pages/user/register'));
const Home = lazy(() => import("./pages/user/home"));
const Books = lazy(() => import('./pages/user/books'));
const AllCategories = lazy(() => import('./pages/user/allcategories'));
const AdminDashboard = lazy(() => import('./pages/admin/admindashboard'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AddBookForm = lazy(() => import('./pages/admin/addbook'));
const ViewBooks = lazy(() => import('./pages/admin/viewbook'));
const AddLibrarian = lazy(() => import('./pages/admin/AddLibrarian'));
const BookDetails = lazy(() => import('./pages/user/bookdetails'));
const ProfilePage = lazy(() => import('./pages/user/profile'));
const LibrarianRequests = lazy(() => import('./pages/librarian/LibrarianRequest'));
const ReturnRequest = lazy(() => import('./pages/librarian/ReturnRequest'));
const AboutUs = lazy(() => import('./pages/user/AboutUs'));
const ContactUs = lazy(() => import('./pages/user/ContactUs'));
const BooksBorrowed = lazy(() => import('./pages/librarian/BooksBorrowed'));
const ForgotPassword = lazy(() => import('./pages/user/ForgetPassword/ForgetPassword'));
const VerifyOTP = lazy(() => import('./pages/user/ForgetPassword/VerifyOtp'));
const ResetPassword = lazy(() => import('./pages/user/ForgetPassword/UpdatePassword'));
const TermsConditions = lazy(() => import('./pages/user/TermsConditions'));
const PrivacyPolicy = lazy(() => import('./pages/user/PrivacyPolicy'));

// Non-intrusive route transition fallback
const RouteLoading = () => (
  <div className="d-flex align-items-center justify-content-center py-5" style={{ minHeight: '60vh' }}>
    <div className="d-flex flex-column align-items-center gap-2 text-secondary">
      <div className="spinner-border text-primary" role="status" style={{ width: '2.2rem', height: '2.2rem' }}>
        <span className="visually-hidden">Loading...</span>
      </div>
      <span className="small fw-semibold text-muted">Loading department library view...</span>
    </div>
  </div>
);

function App() {
  return (
    <Suspense fallback={<RouteLoading />}>
    <Routes>
      <Route path="/">
        <Route path='/admin-login' element={<AdminLogin/>}/>
      </Route>
      
      <Route path="/" element={<Userlayout/>}>
        <Route index element={<Home/>}/>
        <Route path='/books' element={<Books/>}/>
        <Route path='/bookdetails/:id/*' element={<BookDetails/>}/>
        <Route path='/bookdetails/:id' element={<BookDetails/>}/>
        <Route path='/category' element={<AllCategories/>}/>
        <Route path="/register" element={<Register/>}/>
        <Route path="/admin-register" element={<Register/>}/>
        <Route path="/login" element={<Login/>}/>
        <Route path="/aboutus" element={<AboutUs/>}/>
        <Route path="/contactus" element={<ContactUs/>}/>
        <Route path="/forgetPassword" element={<ForgotPassword/>}/>
        <Route path="/verifyotp" element={<VerifyOTP/>}/>
        <Route path="/resetpass" element={<ResetPassword/>}/>
        <Route path="/terms" element={<TermsConditions/>}/>
        <Route path="/privacy" element={<PrivacyPolicy/>}/>
      </Route>
      
      <Route path='/admin' element={<AdminLayout/>}>
        <Route index element={<AdminDashboard/>}/>
        <Route path='addbook' element={<AddBookForm/>}/>
        <Route path='viewbook' element={<ViewBooks/>}/>
        <Route path='addlibrarian' element={<AddLibrarian/>}/>
        <Route path='issuerequest' element={<LibrarianRequests/>}/>
        <Route path='returnrequest' element={<ReturnRequest/>}/>
        <Route path='issued' element={<BooksBorrowed/>}/>
      </Route>
      
      <Route path='/user' element={<Userlayout/>}>
        <Route index element={<ProfilePage/>}/>         
      </Route>
    </Routes>
    </Suspense>
  )
}

export default App;