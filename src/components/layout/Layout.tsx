import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import ToastContainer from '../common/ToastContainer';

export default function Layout() {
  return (
    <div className="min-h-screen bg-navy-main flex">
      <Sidebar />
      <div className="ml-[220px] flex-1 flex flex-col h-screen overflow-hidden">
        <Outlet />
      </div>
      <ToastContainer />
    </div>
  );
}
