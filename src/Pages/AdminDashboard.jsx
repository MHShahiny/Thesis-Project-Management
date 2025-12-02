import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, clearAllData, getAllData } from '@/services/databaseService';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { 
  Users, 
  GraduationCap, 
  FileText, 
  MessageSquare, 
  Calendar, 
  ClipboardList,
  Trash2,
  RefreshCw,
  LogOut,
  Shield
} from 'lucide-react';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [databaseData, setDatabaseData] = useState({});
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    groups: 0,
    proposals: 0
  });

  useEffect(() => {
    // Check if admin is logged in
    const adminUser = localStorage.getItem('adminUser');
    if (!adminUser) {
      navigate('/admin/login');
      return;
    }
    
    loadDatabaseData();
  }, []);

  const loadDatabaseData = async () => {
    try {
      setLoading(true);
      const data = await getAllData();
      setDatabaseData(data);
      
      // Calculate stats
      setStats({
        students: Array.isArray(data.entity_Student) ? data.entity_Student.length : 0,
        teachers: Array.isArray(data.entity_Teacher) ? data.entity_Teacher.length : 0,
        groups: Array.isArray(data.entity_StudentGroup) ? data.entity_StudentGroup.length : 0,
        proposals: Array.isArray(data.entity_Proposal) ? data.entity_Proposal.length : 0
      });
    } catch (error) {
      toast.error('Failed to load database data');
      console.error('Error loading database data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearAllData = async () => {
    if (window.confirm('Are you sure you want to clear ALL data? This cannot be undone.')) {
      try {
        await clearAllData();
        toast.success('All data cleared successfully');
        loadDatabaseData();
      } catch (error) {
        toast.error('Failed to clear data');
        console.error('Error clearing data:', error);
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminUser');
    navigate('/admin/login');
  };

  const entityIcons = {
    Student: <Users className="w-5 h-5" />,
    Teacher: <GraduationCap className="w-5 h-5" />,
    StudentGroup: <Users className="w-5 h-5" />,
    GroupInvitation: <MessageSquare className="w-5 h-5" />,
    Proposal: <FileText className="w-5 h-5" />,
    Message: <MessageSquare className="w-5 h-5" />,
    Meeting: <Calendar className="w-5 h-5" />,
    Task: <ClipboardList className="w-5 h-5" />,
    SharedFile: <FileText className="w-5 h-5" />,
    WeeklyProgress: <ClipboardList className="w-5 h-5" />,
    SupervisionRequest: <FileText className="w-5 h-5" />
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
                <p className="text-slate-500">System administration panel</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button onClick={loadDatabaseData} variant="outline">
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button onClick={handleLogout} variant="outline">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-500">Total Students</p>
                <p className="text-2xl font-bold text-slate-900">{stats.students}</p>
              </div>
            </div>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <GraduationCap className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-500">Total Teachers</p>
                <p className="text-2xl font-bold text-slate-900">{stats.teachers}</p>
              </div>
            </div>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-500">Student Groups</p>
                <p className="text-2xl font-bold text-slate-900">{stats.groups}</p>
              </div>
            </div>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-amber-100 rounded-lg">
                <FileText className="w-6 h-6 text-amber-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-500">Proposals</p>
                <p className="text-2xl font-bold text-slate-900">{stats.proposals}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="px-6 py-5 border-b border-slate-200">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-slate-900">Database Entities</h2>
              <Button 
                onClick={handleClearAllData} 
                variant="destructive"
                className="flex items-center"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear All Data
              </Button>
            </div>
          </div>
          
          {loading ? (
            <div className="py-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
              <p className="mt-4 text-slate-600">Loading database entities...</p>
            </div>
          ) : (
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.entries(databaseData).map(([key, data]) => {
                  const entityName = key.replace('entity_', '');
                  const IconComponent = entityIcons[entityName] || <FileText className="w-5 h-5" />;
                  
                  return (
                    <Card key={key} className="p-5 hover:shadow-md transition-shadow">
                      <div className="flex items-start">
                        <div className="p-2 bg-slate-100 rounded-lg">
                          {IconComponent}
                        </div>
                        <div className="ml-4 flex-1">
                          <h3 className="font-medium text-slate-900">{entityName}</h3>
                          <p className="text-sm text-slate-500 mt-1">
                            {Array.isArray(data) ? `${data.length} records` : '0 records'}
                          </p>
                          
                          {Array.isArray(data) && data.length > 0 && (
                            <div className="mt-3 max-h-32 overflow-y-auto">
                              <ul className="space-y-1">
                                {data.slice(0, 3).map((item, index) => (
                                  <li 
                                    key={index} 
                                    className="text-xs p-2 bg-slate-50 rounded truncate"
                                    title={item.full_name || item.student_id || item.teacher_id || item.title || item.id}
                                  >
                                    {item.full_name || item.student_id || item.teacher_id || item.title || item.id || 'Record'}
                                  </li>
                                ))}
                                {data.length > 3 && (
                                  <li className="text-xs text-slate-400">
                                    + {data.length - 3} more...
                                  </li>
                                )}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}