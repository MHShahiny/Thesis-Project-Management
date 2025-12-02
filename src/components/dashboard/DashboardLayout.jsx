import React, { useState, useEffect } from 'react';
import { Menu } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import Sidebar from './Sidebar';

export default function DashboardLayout({ children, userType, currentPage }) {
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSupervised, setIsSupervised] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    // Check if student is supervised
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (currentUser.group_id && userType === 'student') {
      // We'll set this based on group status
      setIsSupervised(currentUser.isSupervised || false);
    }
    
    return () => window.removeEventListener('resize', checkMobile);
  }, [userType]);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      {!isMobile && (
        <div className="fixed left-0 top-0 h-full z-40">
          <Sidebar 
            userType={userType} 
            isSupervised={isSupervised}
            currentPage={currentPage} 
          />
        </div>
      )}

      {/* Mobile Sidebar */}
      {isMobile && (
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon" 
              className="fixed top-4 left-4 z-50 bg-white shadow-lg rounded-xl"
            >
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72">
            <Sidebar 
              userType={userType} 
              isSupervised={isSupervised}
              currentPage={currentPage}
              onClose={() => setSidebarOpen(false)}
              isMobile
            />
          </SheetContent>
        </Sheet>
      )}

      {/* Main Content */}
      <main className={`flex-1 ${!isMobile ? 'ml-64' : ''}`}>
        <div className="p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}