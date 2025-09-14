import React from "react";
import { Outlet } from "react-router-dom";
import { socket, WebsocketProvider } from "../contexts/websocket-context";
import Sidebar from "./sidebar";
import Header from "./header";

const MainLayout: React.FC = () => {
  return (
    <WebsocketProvider value={socket}>
      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-4 md:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </WebsocketProvider>
  );
};

export default MainLayout;
