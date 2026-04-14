import { Routes, Route } from "react-router-dom";

import Onboarding from "./pages/Onboarding";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import ChatWithAi from "./pages/ChatWithAi";

function App() {
  return (
    <Routes>
      <Route path="/" element={<ChatWithAi />} />
      <Route path="/login" element={<Login />} />   {/* ✅ FIXED */}
      <Route path="/signup" element={<Signup />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/chat" element={<ChatWithAi />} />
    </Routes>
  );
}

export default App;