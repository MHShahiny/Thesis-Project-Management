import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { format } from '@/utils';
import { 
  ClipboardList, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Calendar
} from 'lucide-react';

export default function StudentTasks() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user || localStorage.getItem('userType') !== 'student') {
      navigate(createPageUrl('StudentLogin'));
      return;
    }
    setCurrentUser(user);
    loadData(user);
  }, []);

  const loadData = async (user) => {
    setLoading(true);
    
    if (user.group_id) {
      const tasksData = await base44.entities.Task.filter({ 
        group_id: user.group_id 
      }, '-created_date');
      setTasks(tasksData);
    }
    
    setLoading(false);
  };

  const markComplete = async (task) => {
    await base44.entities.Task.update(task.id, { status: 'completed' });
    toast.success('Task marked as complete!');
    loadData(currentUser);
  };

  const markInProgress = async (task) => {
    await base44.entities.Task.update(task.id, { status: 'in_progress' });
    toast.success('Task started!');
    loadData(currentUser);
  };

  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress');
  const completedTasks = tasks.filter(t => t.status === 'completed');

  const priorityColors = {
    low: 'bg-green-100 text-green-700',
    medium: 'bg-amber-100 text-amber-700',
    high: 'bg-red-100 text-red-700'
  };

  if (loading) {
    return (
      <DashboardLayout userType="student" currentPage="StudentTasks">
        <div className="max-w-5xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid grid-cols-3 gap-6">
            {[1,2,3].map(i => <Skeleton key={i} className="h-64 rounded-xl" />)}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!currentUser?.group_id) {
    return (
      <DashboardLayout userType="student" currentPage="StudentTasks">
        <Card className="p-12 text-center">
          <ClipboardList className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">No Group Yet</h2>
          <p className="text-slate-500">Join a supervised group to see your tasks.</p>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userType="student" currentPage="StudentTasks">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Tasks</h1>
          <p className="text-slate-500 mt-1">Tasks assigned by your supervisor. Complete them to track your progress.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Pending */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 p-3 bg-slate-100 rounded-xl">
              <Clock className="w-5 h-5 text-slate-600" />
              <h3 className="font-semibold text-slate-900">To Do</h3>
              <Badge variant="secondary" className="ml-auto">{pendingTasks.length}</Badge>
            </div>
            {pendingTasks.map((task, idx) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="p-4 hover:shadow-md transition-all">
                  <div className="flex items-start justify-between mb-2">
                    <Badge className={priorityColors[task.priority]}>
                      {task.priority}
                    </Badge>
                    {task.due_date && (
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {format(new Date(task.due_date), 'MMM d')}
                      </span>
                    )}
                  </div>
                  <h4 className="font-medium text-slate-900 mb-1">{task.title}</h4>
                  {task.description && (
                    <p className="text-sm text-slate-500 line-clamp-2">{task.description}</p>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => markInProgress(task)}
                    className="w-full mt-3"
                  >
                    Start Task
                  </Button>
                </Card>
              </motion.div>
            ))}
            {pendingTasks.length === 0 && (
              <Card className="p-6 text-center text-slate-500">
                No pending tasks
              </Card>
            )}
          </div>

          {/* In Progress */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 p-3 bg-blue-100 rounded-xl">
              <AlertCircle className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-slate-900">In Progress</h3>
              <Badge className="ml-auto bg-blue-200 text-blue-700">{inProgressTasks.length}</Badge>
            </div>
            {inProgressTasks.map((task, idx) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="p-4 border-blue-200 hover:shadow-md transition-all">
                  <div className="flex items-start justify-between mb-2">
                    <Badge className={priorityColors[task.priority]}>
                      {task.priority}
                    </Badge>
                    {task.due_date && (
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {format(new Date(task.due_date), 'MMM d')}
                      </span>
                    )}
                  </div>
                  <h4 className="font-medium text-slate-900 mb-1">{task.title}</h4>
                  {task.description && (
                    <p className="text-sm text-slate-500 line-clamp-2">{task.description}</p>
                  )}
                  <Button
                    size="sm"
                    onClick={() => markComplete(task)}
                    className="w-full mt-3 bg-green-500 hover:bg-green-600"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-1" />
                    Mark Complete
                  </Button>
                </Card>
              </motion.div>
            ))}
            {inProgressTasks.length === 0 && (
              <Card className="p-6 text-center text-slate-500">
                No tasks in progress
              </Card>
            )}
          </div>

          {/* Completed */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 p-3 bg-green-100 rounded-xl">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-slate-900">Completed</h3>
              <Badge className="ml-auto bg-green-200 text-green-700">{completedTasks.length}</Badge>
            </div>
            {completedTasks.map((task, idx) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="p-4 bg-green-50 border-green-200">
                  <div className="flex items-start justify-between mb-2">
                    <Badge className="bg-green-100 text-green-700">Done</Badge>
                  </div>
                  <h4 className="font-medium text-slate-900 mb-1 line-through opacity-70">{task.title}</h4>
                </Card>
              </motion.div>
            ))}
            {completedTasks.length === 0 && (
              <Card className="p-6 text-center text-slate-500">
                No completed tasks
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}