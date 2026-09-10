import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import AdminNavbar from "../components/adminnavbar";
import AdminFooter from "../components/AdminFooter";
import { ToastContainer } from 'react-toastify';

export default function AdminLayout() {
  const isAuthorized = () => {
    const t = localStorage.getItem("authToken");
    const r = localStorage.getItem("role");
    return Boolean(t && (r === "librarian" || r === "admin"));
  };

  const [render, setRender] = useState(isAuthorized);
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthorized()) {
      setRender(true);
    } else {
      setRender(false);
      navigate("/admin-login");
    }    
  }, []);


  return (
    <>

    {render ? <><AdminNavbar />
          <Outlet />
          <AdminFooter /></> :
          null
          }
          <ToastContainer
position="top-right"
autoClose={1000}
hideProgressBar={false}
newestOnTop={false}
closeOnClick
rtl={false}
pauseOnFocusLoss
draggable
pauseOnHover
theme="light"
/> 
    </>
  );
}
