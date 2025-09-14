import React from "react";

const Header: React.FC = () => {
  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white border-b-2 border-gray-300">
      <div className="flex items-center">
        <h2 className="text-4xl font-semibold text-gray-800">Welcome, Admin</h2>
      </div>
    </header>
  );
};

export default Header;
