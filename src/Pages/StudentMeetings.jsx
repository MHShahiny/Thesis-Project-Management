import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import { format } from '@/utils';
import { 
  Calendar, 
  Clock, 
  MapPin,
  Video,
  Check
} from 'lucide-react';

export default function StudentMeetings() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [meetings, setMeetings] = useState([]);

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
      const meetingsData = await base44.entities.Meeting.filter({ 
        group_id: user.group_id 
      }, '-scheduled_date');
      setMeetings(meetingsData);
    }
    
    setLoading(false);
  };

  const upcomingMeetings = meetings.filter(m => m.status === 'scheduled');
  const completedMeetings = meetings.filter(m => m.status === 'completed');

  if (loading) {
    return (
      <DashboardLayout userType="student" currentPage="StudentMeetings">
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </DashboardLayout>
    );
  }

  if (!currentUser?.group_id) {
    return (
      <DashboardLayout userType="student" currentPage="StudentMeetings">
        <Card className="p-12 text-center">
          <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">No Group Yet</h2>
          <p className="text-slate-500">Join a supervised group to see meetings.</p>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userType="student" currentPage="StudentMeetings">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Meetings</h1>
          <p className="text-slate-500 mt-1">Scheduled meetings with your supervisor</p>
        </div>

        {/* Upcoming */}
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-500" />
            Upcoming ({upcomingMeetings.length})
          </h2>
          
          {upcomingMeetings.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-slate-500">No upcoming meetings</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {upcomingMeetings.map((meeting, idx) => (
                <motion.div
                  key={meeting.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Card className="p-6 hover:shadow-lg transition-all">
                    <div className="flex items-start justify-between">
                      <div>
                        <Badge className="bg-blue-100 text-blue-700 mb-2">
                          {meeting.duration_minutes} min
                        </Badge>
                        <h3 className="text-lg font-semibold text-slate-900">{meeting.title}</h3>
                        {meeting.description && (
                          <p className="text-slate-500 text-sm mt-1">{meeting.description}</p>
                        )}
                        <div className="flex items-center gap-4 mt-3 text-sm text-slate-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {format(new Date(meeting.scheduled_date), 'EEEE, MMM d, yyyy')}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {format(new Date(meeting.scheduled_date), 'h:mm a')}
                          </span>
                        </div>
                        {(meeting.location || meeting.meeting_link) && (
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            {meeting.location && (
                              <span className="flex items-center gap-1 text-slate-500">
                                <MapPin className="w-4 h-4" />
                                {meeting.location}
                              </span>
                            )}
                            {meeting.meeting_link && (
                              <a 
                                href={meeting.meeting_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
                              >
                                <Video className="w-4 h-4" />
                                Join Meeting
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Completed */}
        {completedMeetings.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Check className="w-5 h-5 text-green-500" />
              Past Meetings ({completedMeetings.length})
            </h2>
            <div className="space-y-4">
              {completedMeetings.map((meeting) => (
                <Card key={meeting.id} className="p-4 bg-slate-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-slate-900">{meeting.title}</h3>
                      <p className="text-sm text-slate-500">
                        {format(new Date(meeting.scheduled_date), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <Badge className="bg-green-100 text-green-700">Completed</Badge>
                  </div>
                  {meeting.notes && (
                    <p className="mt-2 text-sm text-slate-600 bg-white p-3 rounded-lg">
                      {meeting.notes}
                    </p>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}