import { NavLink, useNavigate } from "react-router-dom";
import {
  ChartNoAxesCombined,
  ClipboardList,
  CircleHelp,
  LogOut,
  UserRound,
} from "lucide-react";
import Logo from "../../../assets/logo.png";

const navigation = [
  { label: "Contests", to: "contest", icon: ClipboardList },
  { label: "Questions", to: "questions", icon: CircleHelp },
  { label: "Results", to: "result", icon: ChartNoAxesCombined },
  { label: "Profile", to: "profile", icon: UserRound },
];

const SideBar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("role");
    navigate("/");
  };

  return (
    <aside className="flex w-full flex-col border-b border-slate-800 bg-slate-950 p-4 text-slate-200 md:h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r md:p-5">
      <div className="flex items-center gap-3 rounded-xl bg-white px-3 py-2.5">
        <img src={Logo} alt="QuizCave" className="h-10 w-14 object-contain" />
        <div>
          <p className="text-sm font-bold text-slate-900">QuizCave</p>
          <p className="text-xs text-slate-500">Administration</p>
        </div>
      </div>

      <nav className="mt-5 md:mt-10" aria-label="Admin navigation">
        <p className="mb-2 hidden px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 md:block">
          Workspace
        </p>
        <ul className="flex flex-wrap gap-1.5 md:flex-col">
          {navigation.map(({ label, to, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-teal-500 text-white shadow-sm shadow-teal-950/20"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon aria-hidden="true" size={18} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <button
        onClick={handleLogout}
        className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white md:mt-auto"
      >
        <LogOut aria-hidden="true" size={18} />
        Logout
      </button>
    </aside>
  );
};

export default SideBar;
