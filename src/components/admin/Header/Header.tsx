import { ShieldCheck } from "lucide-react";

const Header = () => {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur sm:px-8">
      <div>
        <p className="text-sm font-semibold text-slate-900">Admin workspace</p>
        <p className="mt-0.5 text-xs text-slate-500">
          Manage assessments and results
        </p>
      </div>
      <div className="flex items-center gap-3">
        <span className="hidden text-sm font-medium text-slate-600 sm:inline">
          Administrator
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-50 text-teal-700 ring-1 ring-teal-100">
          <ShieldCheck aria-hidden="true" size={18} />
        </span>
      </div>
    </header>
  );
};

export default Header;
