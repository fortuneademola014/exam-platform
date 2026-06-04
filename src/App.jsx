import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import RegisterSchool from "./pages/RegisterSchool";
import AdminDashboard from "./pages/AdminDashboard";
import JuryDashboard from "./pages/JuryDashboard";
import SchoolDashboard from "./pages/SchoolDashboard";
import ManageGrades from "./pages/ManageGrades";
import Deliberation from "./pages/Deliberation";
import ManageSessions from "./pages/ManageSessions";
import ManageSeries from "./pages/ManageSeries";
import SchoolResults from "./pages/SchoolResults";
import PublicResults from "./pages/PublicResults";
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register-school" element={<RegisterSchool />} />
          
          {/* Routes Admin */}
          <Route path="/admin" element={
            <PrivateRoute allowedRoles={["admin"]}>
              <Navbar />
              <AdminDashboard />
            </PrivateRoute>
          } />
          
          <Route path="/admin/grades" element={
            <PrivateRoute allowedRoles={["admin"]}>
              <Navbar />
              <ManageGrades />
            </PrivateRoute>
          } />
          
          <Route path="/admin/deliberation" element={
            <PrivateRoute allowedRoles={["admin"]}>
              <Navbar />
              <Deliberation />
            </PrivateRoute>
          } />
          
          <Route path="/admin/sessions" element={
            <PrivateRoute allowedRoles={["admin"]}>
              <Navbar />
              <ManageSessions />
            </PrivateRoute>
          } />
          
          <Route path="/admin/series" element={
            <PrivateRoute allowedRoles={["admin"]}>
              <Navbar />
              <ManageSeries />
            </PrivateRoute>
          } />
          
          {/* Routes Jury */}
          <Route path="/jury" element={
            <PrivateRoute allowedRoles={["jury"]}>
              <Navbar />
              <JuryDashboard />
            </PrivateRoute>
          } />
          
          {/* Routes École */}
          <Route path="/school" element={
            <PrivateRoute allowedRoles={["school"]}>
              <Navbar />
              <SchoolDashboard />
            </PrivateRoute>
          } />
          
          <Route path="/school/results" element={
            <PrivateRoute allowedRoles={["school"]}>
              <Navbar />
              <SchoolResults />
            </PrivateRoute>
          } />
          <Route path="/results" element={<PublicResults />} />
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;