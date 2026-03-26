import Sidebar from './Sidebar';
import TopNavbar from './TopNavbar';

const AppLayout = ({ children, title = 'Dashboard' }) => {
    return (
        <div className="flex bg-gray-50 min-h-screen">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0">
                <TopNavbar title={title} />
                <main className="p-8 flex-1">
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AppLayout;
