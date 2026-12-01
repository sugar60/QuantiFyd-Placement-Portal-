import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";

import ProtectedRoute from "./components/ProtectedRoute";
import RoleProtectedRoute from "./components/RoleProtectedRoute";
import FacultyDashboard from "./pages/FacultyDashboard";

// faculty
import FacultyHome from "./pages/faculty/FacultyHome";
import FacultyStudents from "./pages/faculty/FacultyStudents";
import FacultyCourses from "./pages/faculty/FacultyCourses";
import FacultyAssessments from "./pages/faculty/FacultyAssessments";
import FacultyDocuments from "./pages/faculty/FacultyDocuments";
import FacultyEvents from "./pages/faculty/FacultyEvents";
import FacultyProfile from "./pages/faculty/FacultyProfile";
import FacultySettings from "./pages/faculty/FacultySettings";
import FacultyCourseDetails from "./pages/faculty/FacultyCourseDetails";

// admin
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminHome from "./pages/admin/AdminHome";
import AdminCourses from "./pages/admin/AdminCourses";
import AdminCourseCreate from "./pages/admin/AdminCourseCreate";
import AdminCourseManage from "./pages/admin/AdminCourseManage";
import AdminAssessments from "./pages/admin/AdminAssessments";
import AdminDocuments from "./pages/admin/AdminDocuments";
import AdminEvents from "./pages/admin/AdminEvents";
import AdminProfile from "./pages/admin/AdminProfile";
import AdminSetting from "./pages/admin/AdminSetting";
import Students from "./pages/admin/Students";
import Faculty from "./pages/admin/Faculty";
import Report from "./pages/admin/Report";
import StudentReport from "./pages/admin/StudentReport";

// placement
import PlacementDashboard from "./pages/PlacementDashboard";
import PlacementHome from "./pages/placement/PlacementHome";
import PlacementDrives from "./pages/placement/PlacementDrives";
import PlacementStudents from "./pages/placement/PlacementStudents";
import PlacementCompanies from "./pages/placement/PlacementCompanies";
import PlacementCredentials from "./pages/placement/PlacementCredentials";
import PlacementEvents from "./pages/placement/PlacementEvents";
import PlacementProfile from "./pages/placement/PlacementProfile";
import PlacementSettings from "./pages/placement/PlacementSettings";

// student
import AssessmentResult from "./pages/student/AssessmentResult";
import AssessmentTake from "./pages/student/AssessmentTake";
import DashboardHome from "./pages/student/DashboardHome";
import PRDM from "./pages/student/PRDM";
import Assessment from "./pages/student/Assessment";
import Activities from "./pages/student/Activities";
import UpDocuments from "./pages/student/UpDocuments";
import Courses from "./pages/student/Courses";
import Events from "./pages/student/Events";
import Profile from "./pages/student/Profile";
import Settings from "./pages/student/Settings";
import StudentDashboard from "./pages/student/StudentDashboard";
import CourseLearning from "./components/dashboard/CourseLearning";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          {/* STUDENT */}
          <Route element={<RoleProtectedRoute allowedRoles={["student"]} />}>
            <Route path="/student" element={<StudentDashboard />}>
              <Route index element={<DashboardHome />} />
              <Route path="prdm" element={<PRDM />} />
              <Route path="assessment" element={<Assessment />} />
              <Route
                path="assessment/:assessmentId/take"
                element={<AssessmentTake />}
              />
              <Route
                path="assessment/:assessmentId/result"
                element={<AssessmentResult />}
              />
              <Route path="activities" element={<Activities />} />
              <Route path="upload" element={<UpDocuments />} />
              <Route path="courses" element={<Courses />} />
              <Route
                path="courses/:courseId/learn"
                element={<CourseLearning />}
              />
              <Route path="events" element={<Events />} />
              <Route path="profile" element={<Profile />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Route>

          {/* ADMIN */}
          <Route element={<RoleProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<AdminDashboard />}>
              <Route index element={<AdminHome />} />
              <Route path="courses" element={<AdminCourses />} />
              <Route path="courses/create" element={<AdminCourseCreate />} />
              <Route path="courses/:courseId" element={<AdminCourseManage />} />
              <Route
                path="courses/:courseId/edit"
                element={<AdminCourseCreate />}
              />
              <Route path="assessments" element={<AdminAssessments />} />
              <Route path="documents" element={<AdminDocuments />} />
              <Route path="events" element={<AdminEvents />} />
              <Route path="profile" element={<AdminProfile />} />
              <Route path="settings" element={<AdminSetting />} />
              <Route path="students" element={<Students />} />
              <Route path="faculty" element={<Faculty />} />
              <Route path="reports" element={<Report />} />
              <Route
                path="reports/student/:studentId"
                element={<StudentReport />}
              />
            </Route>
          </Route>

          {/* FACULTY */}
          <Route element={<RoleProtectedRoute allowedRoles={["faculty"]} />}>
            <Route path="/faculty" element={<FacultyDashboard />}>
              <Route index element={<FacultyHome />} />
              <Route path="students" element={<FacultyStudents />} />
              <Route path="courses" element={<FacultyCourses />} />
              <Route
                path="/faculty/courses/:courseId"
                element={<FacultyCourseDetails />}
              />
              <Route path="assessments" element={<FacultyAssessments />} />
              <Route path="documents" element={<FacultyDocuments />} />
              <Route path="events" element={<FacultyEvents />} />
              <Route path="profile" element={<FacultyProfile />} />
              <Route path="settings" element={<FacultySettings />} />
            </Route>
          </Route>

          {/* PLACEMENT */}
          <Route element={<RoleProtectedRoute allowedRoles={["placement"]} />}>
            <Route path="/placement" element={<PlacementDashboard />}>
              <Route index element={<PlacementHome />} />
              <Route path="drives" element={<PlacementDrives />} />
              <Route path="students" element={<PlacementStudents />} />
              <Route path="companies" element={<PlacementCompanies />} />
              <Route path="credentials" element={<PlacementCredentials />} />
              <Route path="events" element={<PlacementEvents />} />
              <Route path="profile" element={<PlacementProfile />} />
              <Route path="settings" element={<PlacementSettings />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
