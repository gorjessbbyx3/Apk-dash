import React, { ReactNode } from "react";
import Sidebar from "./Sidebar";

interface AdminLayoutProps {
  children: ReactNode;
  title?: string;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children, title }) => {
  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          {title && (
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500">
                  Today: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
                <button className="p-2 bg-gray-100 rounded-lg">
                  <span className="material-icons text-gray-600">notifications</span>
                </button>
              </div>
            </div>
          )}
          
          {children}
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
