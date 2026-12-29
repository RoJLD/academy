import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./Layout";
import CoursePage from "./pages/CoursePage";
import CoursesPage from "./pages/CoursesPage";
import LessonPage from "./pages/LessonPage";
import MonteCarloStudioPage from "./pages/MonteCarloStudioPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<CoursesPage />} />
        <Route path="studio/monte-carlo" element={<MonteCarloStudioPage />} />
        <Route path=":courseId" element={<CoursePage />} />
        <Route path=":courseId/:lessonId" element={<LessonPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
