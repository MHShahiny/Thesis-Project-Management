import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { db } from '@/services/databaseService';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import { 
  Users, 
  FileText, 
  MessageSquare, 
  Send, 
  ArrowRight,
  CheckCircle,
  Clock,
  UserPlus,
  BookOpen,
  Bell,
  Sparkles,
  Edit3
} from 'lucide-react';
import ProfileEditModal from '@/components/profile/ProfileEditModal';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [group, setGroup] = useState(null);
  const [groupMembers, setGroupMembers] = useState([]);
  const [proposal, setProposal] = useState(null);
  const [pendingInvites, setPendingInvites] = useState([]);
  const [requests, setRequests] = useState([]);
  const [showProfileEdit, setShowProfileEdit] = useState(false);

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
    
    // Load group if exists
    if (user.group_id) {
      const groups = await db.entities.StudentGroup.filter({ id: user.group_id });
      if (groups.length > 0) {
        setGroup(groups[0]);
        
        // Load group members
        const members = await db.entities.Student.filter({ group_id: groups[0].id });
        setGroupMembers(members);
        
        // Load proposal
        const proposals = await db.entities.Proposal.filter({ group_id: groups[0].id });
        if (proposals.length > 0) setProposal(proposals[0]);
        
        // Load supervision requests
        const reqs = await db.entities.SupervisionRequest.filter({ group_id: groups[0].id });
        setRequests(reqs);
      }
    }
    
    // Load pending invitations to this student
    const invites = await db.entities.GroupInvitation.filter({ 
      to_student_id: user.student_id,
      status: 'pending'
    });
    setPendingInvites(invites);
    
    setLoading(false);
  };

  const handleAcceptInvite = async (invite) => {
    try {
      // Update invitation
      await db.entities.GroupInvitation.update(invite.id, { status: 'accepted' });
      
      // Update student with group_id
      await db.entities.Student.update(currentUser.id, { group_id: invite.group_id });
      
      // Update group member_ids
      const groups = await db.entities.StudentGroup.filter({ id: invite.group_id });
      if (groups.length > 0) {
        const updatedMembers = [...(groups[0].member_ids || []), currentUser.student_id];
        await db.entities.StudentGroup.update(invite.group_id, { member_ids: updatedMembers });
      }
      
      // Refresh user data
      const updatedUser = { ...currentUser, group_id: invite.group_id };
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      setCurrentUser(updatedUser);
      
      loadData(updatedUser);
      toast.success('Group invitation accepted!');
    } catch (error) {
      console.error('Error accepting invite:', error);
      toast.error('Failed to accept invitation. Please try again.');
    }
  };

  const handleDeclineInvite = async (invite) => {
    try {
      // Update invitation status to declined
      await db.entities.GroupInvitation.update(invite.id, { status: 'declined' });
      
      // Remove from pending invites
      setPendingInvites(pendingInvites.filter(i => i.id !== invite.id));
      toast.success('Group invitation declined.');
    } catch (error) {
      console.error('Error declining invite:', error);
      toast.error('Failed to decline invitation. Please try again.');
    }
  };

  const handleUpdateProfile = async (profileData) => {
    try {
      const updatedUser = await db.entities.Student.update(currentUser.id, profileData);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      setCurrentUser(updatedUser);
      return updatedUser;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  };

  const initials = currentUser?.full_name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase() || 'S';

  if (loading) {
    return (
      <DashboardLayout userType="student" currentPage="StudentDashboard">
        <div className="space-y-6">
          <Skeleton className="h-32 rounded-2xl" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userType="student" currentPage="StudentDashboard">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-8 text-white relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-5">
              <Avatar className="w-20 h-20 border-4 border-white/30 shadow-xl">
                <AvatarImage src={currentUser?.profile_photo} />
                <AvatarFallback className="text-2xl font-bold bg-white/20 text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-3xl font-bold mb-1">Welcome, {currentUser?.full_name}!</h1>
                <p className="text-blue-100 flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-white/20 rounded-full text-sm">
                    ID: {currentUser?.student_id}
                  </span>
                  {currentUser?.department && (
                    <span className="px-2 py-0.5 bg-white/20 rounded-full text-sm">
                      {currentUser?.department}
                    </span>
                  )}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button 
                onClick={() => setShowProfileEdit(true)}
                variant="secondary" 
                className="bg-white/20 hover:bg-white/30 text-white border-white/30"
              >
                <Edit3 className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
              
              {group?.status === 'supervised' && (
                <Badge className="bg-green-500 text-white px-4 py-2 text-sm">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Supervised
                </Badge>
              )}
            </div>
          </div>
        </motion.div>

        {/* Pending Invitations */}
        {pendingInvites.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="p-6 border-amber-200 bg-amber-50">
              <div className="flex items-center gap-3 mb-4">
                <Bell className="w-5 h-5 text-amber-600" />
                <h2 className="font-semibold text-slate-900">Pending Group Invitations</h2>
              </div>
              <div className="space-y-3">
                {pendingInvites.map((invite) => (
                  <div key={invite.id} className="flex items-center justify-between bg-white p-4 rounded-xl">
                    <div>
                      <p className="font-medium text-slate-900">Group Invitation</p>
                      <p className="text-sm text-slate-500">From: {invite.from_student_id}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleAcceptInvite(invite)}
                        className="bg-green-500 hover:bg-green-600"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Accept
                      </Button>
                      <Button
                        onClick={() => handleDeclineInvite(invite)}
                        variant="outline"
                        className="border-red-500 text-red-500 hover:bg-red-50"
                      >
                        Decline
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            icon={Users}
            label="Group Members"
            value={groupMembers.length || 0}
            iconBg="bg-indigo-500"
            delay={0.1}
          />
          <StatCard
            icon={FileText}
            label="Proposal Status"
            value={proposal?.status?.replace('_', ' ') || 'Not Started'}
            iconBg="bg-emerald-500"
            delay={0.2}
          />
          <StatCard
            icon={Send}
            label="Requests Sent"
            value={requests.length}
            iconBg="bg-amber-500"
            delay={0.3}
          />
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {!group && (
              <Link to={createPageUrl('SelectPartners')}>
                <Card className="p-5 hover:shadow-lg transition-all duration-300 cursor-pointer group border-slate-100 hover:border-blue-200">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-500 transition-colors">
                      <UserPlus className="w-6 h-6 text-blue-600 group-hover:text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">Select Partners</h3>
                      <p className="text-sm text-slate-500">Form your group</p>
                    </div>
                  </div>
                </Card>
              </Link>
            )}
            
            {group && (
              <Link to={createPageUrl('GroupChat')}>
                <Card className="p-5 hover:shadow-lg transition-all duration-300 cursor-pointer group border-slate-100 hover:border-blue-200">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center group-hover:bg-purple-500 transition-colors">
                      <MessageSquare className="w-6 h-6 text-purple-600 group-hover:text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">Group Chat</h3>
                      <p className="text-sm text-slate-500">Discuss with team</p>
                    </div>
                  </div>
                </Card>
              </Link>
            )}
            
            <Link to={createPageUrl('CreateProposal')}>
              <Card className="p-5 hover:shadow-lg transition-all duration-300 cursor-pointer group border-slate-100 hover:border-blue-200">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center group-hover:bg-emerald-500 transition-colors">
                    <Sparkles className="w-6 h-6 text-emerald-600 group-hover:text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">Create Proposal</h3>
                    <p className="text-sm text-slate-500">AI-powered generator</p>
                  </div>
                </div>
              </Card>
            </Link>
            
            <Link to={createPageUrl('SuggestedTeachers')}>
              <Card className="p-5 hover:shadow-lg transition-all duration-300 cursor-pointer group border-slate-100 hover:border-blue-200">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center group-hover:bg-amber-500 transition-colors">
                    <BookOpen className="w-6 h-6 text-amber-600 group-hover:text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">Find Supervisors</h3>
                    <p className="text-sm text-slate-500">Auto-suggested</p>
                  </div>
                </div>
              </Card>
            </Link>
          </div>
        </motion.div>

        {/* Group Members */}
        {groupMembers.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-slate-900">Your Group</h2>
                <Badge variant="outline">{group?.project_type || 'Undecided'}</Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {groupMembers.map((member) => (
                  <div key={member.id} className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                    <Avatar>
                      <AvatarImage src={member.profile_photo} />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                        {member.full_name?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-slate-900">{member.full_name}</p>
                      <p className="text-sm text-slate-500">ID: {member.student_id}</p>
                      {member.is_group_admin && (
                        <Badge className="mt-1 text-xs bg-blue-100 text-blue-700">Admin</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {/* Proposal Status */}
        {proposal && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-slate-900">Your Proposal</h2>
                <Badge className={
                  proposal.status === 'approved' ? 'bg-green-100 text-green-700' :
                  proposal.status === 'submitted' ? 'bg-blue-100 text-blue-700' :
                  proposal.status === 'revision_required' ? 'bg-amber-100 text-amber-700' :
                  'bg-slate-100 text-slate-700'
                }>
                  {proposal.status?.replace('_', ' ')}
                </Badge>
              </div>
              <h3 className="text-lg font-medium text-slate-900 mb-2">{proposal.title}</h3>
              <p className="text-slate-500 line-clamp-2">{proposal.description}</p>
              <Link to={createPageUrl('CreateProposal')}>
                <Button variant="outline" className="mt-4">
                  View Details
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </Card>
          </motion.div>
        )}
      </div>
      <ProfileEditModal
        isOpen={showProfileEdit}
        onClose={() => setShowProfileEdit(false)}
        user={currentUser}
        userType="student"
        onSave={handleUpdateProfile}
      />
    </DashboardLayout>
  );
}