import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./Layout";
import BesoinsPage from "./pages/BesoinsPage";
import BlackScholesStudioPage from "./pages/BlackScholesStudioPage";
import CoursePage from "./pages/CoursePage";
import CoursesPage from "./pages/CoursesPage";
import EssaiPage from "./pages/EssaiPage";
import HedgingStudioPage from "./pages/HedgingStudioPage";
import LessonPage from "./pages/LessonPage";
import MonteCarloStudioPage from "./pages/MonteCarloStudioPage";
import TrainingPage from "./pages/TrainingPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<CoursesPage />} />
        <Route path="studio/black-scholes" element={<BlackScholesStudioPage />} />
        <Route path="studio/couverture" element={<HedgingStudioPage />} />
        <Route path="studio/monte-carlo" element={<MonteCarloStudioPage />} />
        <Route path="entrainement" element={<TrainingPage />} />
        <Route path="besoins" element={<BesoinsPage />} />
        <Route path="essai" element={<EssaiPage />} />
        <Route path=":courseId" element={<CoursePage />} />
        <Route path=":courseId/:lessonId" element={<LessonPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
