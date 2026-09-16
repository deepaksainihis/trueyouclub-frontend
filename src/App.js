import { BrowserRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import PageRouter from './router/PageRouter';
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { Provider } from 'react-redux';
import store from '../src/redux/store';
import { HelperFunction } from '../src/util/Helper';
import { useEffect } from 'react';
import AICoachWidget from './components/Chatbot/AICoachWidget';


function App() {
  const {getlocalStorageData} = HelperFunction();
  const userRole = getlocalStorageData().role;
  return (
    <BrowserRouter>
      <ToastContainer />
      <Provider store={store}>
          {/* <AuthRouter /> */}
          <PageRouter userRole={userRole}/>
          <AICoachWidget />
      </Provider>
    </BrowserRouter>
  );
}
export default App;
