import { Outlet } from "react-router-dom";
import Header from "./Header/Header";
import SideBar from "./sidebar/SideBar";

const Layout = () => {
  return (
    <div className="min-h-screen bg-slate-100 md:flex md:h-screen md:overflow-hidden">
      <SideBar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5 lg:p-7">
          <div className="min-h-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
