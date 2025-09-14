import React from "react";
import { NavLink } from "react-router-dom";
import { RiDashboardLine, RiFileList2Line } from "react-icons/ri";

const navItems = [
  { name: "Dashboard", to: "/", icon: RiDashboardLine, end: true },
  {
    name: "Providers",
    to: "/providers-mapping",
    icon: RiFileList2Line,
    end: false,
  },
  { name: "Job Logs", to: "/job-logs", icon: RiFileList2Line, end: false },
];

const Sidebar: React.FC = () => {
  return (
    <div className="hidden md:flex flex-col w-64 bg-gray-800">
      <div className="flex items-center justify-center h-16 bg-gray-900">
        <span className="text-white font-bold text-2xl">Stonks</span>
      </div>
      <div className="flex flex-col flex-1 overflow-y-auto">
        <nav className="flex-1 px-2 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center px-4 py-2 mt-2 text-gray-100 rounded-md hover:bg-gray-700 ${
                  isActive ? "bg-gray-700" : ""
                }`
              }
            >
              <item.icon className="h-6 w-6 mr-3" />
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;
