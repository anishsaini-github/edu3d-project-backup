import { BrowserRouter, Routes, Route } from "react-router-dom";

import Index from "@/pages/Index";
import Login from "@/pages/Login";
import Register from "@/pages/register";

import ProtectedRoute from "@/routes/ProtectedRoute";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

// Teacher dashboard components
import TeacherDashboard from "@/components/dashboard/TeacherDashboard";
import UploadModel from "@/components/dashboard/UploadModel";
import MyModels from "@/components/dashboard/MyModels";
import Assignments from "@/components/dashboard/Assignments";
import AssignmentDetail from "@/components/dashboard/AssignmentDetail";
import AssignmentSubmissions from "@/components/dashboard/AssignmentSubmissions";
import Students from "@/components/dashboard/Students";
import { DashboardHome } from "@/components/dashboard/DashboardLayout";

// New learning flow components
import ManageSubjects from "@/components/dashboard/ManageSubjects";
import SubjectLibrary from "@/components/dashboard/SubjectLibrary";
import SubjectDetail from "@/components/dashboard/SubjectDetail";
import TopicViewer from "@/components/dashboard/TopicViewer";
import CollaborationListing from "@/components/dashboard/CollaborationListing";
import RoomViewer from "@/components/collaboration/RoomViewer";
import AchievementDashboard from "@/components/dashboard/AchievementDashboard";
import Leaderboard from "@/components/dashboard/Leaderboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Index />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          {/* Default dashboard */}
          <Route index element={<DashboardHome />} />

          {/* Teacher routes */}
          <Route path="manage-subjects" element={<ManageSubjects />} />
          <Route path="upload" element={<UploadModel />} />
          <Route path="models" element={<MyModels />} />
          <Route path="assignments" element={<Assignments />} />
          <Route path="assignments/:id" element={<AssignmentDetail />} />
          <Route path="assignments/:id/submissions" element={<AssignmentSubmissions />} />
          <Route path="students" element={<Students />} />

          {/* Student routes */}
          <Route path="subjects" element={<SubjectLibrary />} />
          <Route path="library" element={<SubjectLibrary onlySubscribed={true} />} />
          <Route path="subjects/:id" element={<SubjectDetail />} />
          <Route path="topics/:id" element={<TopicViewer />} />
          <Route path="collaboration" element={<CollaborationListing />} />
          <Route path="collaboration/:roomId" element={<RoomViewer />} />
          <Route path="achievements" element={<AchievementDashboard />} />
          <Route path="leaderboard" element={<Leaderboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
