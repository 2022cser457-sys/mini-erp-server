import React from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar'; // This will be the new "Topbar" concept

const Layout = ({ children }) => {
    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <Sidebar />
            <div style={{ flex: 1, marginLeft: '260px', display: 'flex', flexDirection: 'column' }}>
                {/* Navbar removed as per request */}
                <main className="flex-1 p-8 bg-slate-50">
                    <div className="container mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
