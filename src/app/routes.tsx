import { createBrowserRouter } from "react-router";
import { Root } from "./components/Root";
import { PatientFinder } from "./components/PatientFinder";
import { AdminDashboard } from "./components/AdminDashboard";
import { DermatologistLanding } from "./components/DermatologistLanding";
import { Login } from "./components/Login";
import { DermatologistRegister } from "./components/DermatologistRegister";
import { ProtectedRoute } from "./components/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: PatientFinder },
      { path: "login", Component: Login },
      { path: "register", Component: DermatologistRegister },
      { 
        path: "admin", 
        element: (
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        ),
      },
      { path: "dr/:dermatologistId", Component: DermatologistLanding },
    ],
  },
]);