import React, { useEffect } from "react";
import { Route, Routes } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Auth from './pages/Auth';
import axios from 'axios';
import { useDispatch } from "react-redux";
import { setUserData } from "./redux/userSlice";
import InterviewReport from "./pages/InterviewReport";
import InterviewPage from "./pages/InterviewPage";
import InterviewHistory from "./pages/InterviewHistory";
import { ServerUrl } from "./config";

// Re-exported so existing `import { ServerUrl } from '../App'` keeps working.
export { ServerUrl };

function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    const getUser = async () => {
      try {
        const result = await axios.get(`${ServerUrl}/api/user/current-user`, { withCredentials: true });
        dispatch(setUserData(result.data));
      } catch (error) {
        // 401 simply means "not signed in yet" - that is not an error worth logging.
        if (error?.response?.status !== 401) console.log(error);
        dispatch(setUserData(null));
      }
    };
    getUser()
  }, [dispatch]);

  return (
    <Routes>
      <Route path='/' element={<Home />} />
      <Route path='/auth' element={<Auth />} />
      <Route path='/interview' element={<InterviewPage />} />
      <Route path='/history' element={<InterviewHistory />} />
      <Route path='/report/:id' element={<InterviewReport />} />
    </Routes>
  );
}

export default App;
