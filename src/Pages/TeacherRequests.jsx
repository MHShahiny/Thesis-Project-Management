import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { 
  Send, 
  Clock, 
  Check, 
  X, 
  Users, 
  FileText,
  Eye,
  Loader2
} from 'lucide-react';
import { format } from '@/utils';

export default function TeacherRequests() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [requests, setRequests] = useState([]);
  const [proposals, setProposals] = useState({});
  const [groups, setGroups] = useState({});
  const [students, setStudents] = useState({});
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedProposal, setSelectedProposal] = useState(null);
  const [response, setResponse] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user || localStorage.getItem('userType') !== 'teacher') {
      navigate(createPageUrl('TeacherLogin'));
      return;
    }
    setCurrentUser(user);
    loadData(user);
  }, []);

  const loadData = async (user) => {
    setLoading(true);
    
    // Load all requests for this teacher
    const reqs = await base44.entities.SupervisionRequest.filter({ 
      teacher_id: user.teacher_id 
    });
    setRequests(reqs);
    
    // Load proposals
    const proposalIds = [...new Set(reqs.map(r => r.proposal_id))];
    const propsData = await base44.entities.Proposal.list();
    const propsMap = {};
    propsData.forEach(p => propsMap[p.id] = p);
    setProposals(propsMap);
    
    // Load groups
    const groupIds = [...new Set(reqs.map(r => r.group_id))];
    const groupsData = await base44.entities.StudentGroup.list();
    const groupsMap = {};
    groupsData.forEach(g => groupsMap[g.id] = g);
    setGroups(groupsMap);
    
    // Load students
    const studentsData = await base44.entities.Student.list();
    const studentsMap = {};
    studentsData.forEach(s => {
      studentsMap[s.student_id] = s;
      studentsMap[s.id] = s;
    });
    setStudents(studentsMap);
    
    setLoading(false);
  };

  const handleAccept = async (request) => {
    setProcessing(true);
    
    // Update request status
    await base44.entities.SupervisionRequest.update(request.id, { 
      status: 'accepted',
      teacher_response: response
    });
    
    // Update group with assigned teacher
    await base44.entities.StudentGroup.update(request.group_id, { 
      assigned_teacher_id: currentUser.teacher_id,
      status: 'supervised'
    });
    
    // Update teacher's student count
    const group = groups[request.group_id];
    const memberCount = group?.member_ids?.length || 1;
    await base44.entities.Teacher.update(currentUser.id, { 
      current_students_count: (currentUser.current_students_count || 0) + memberCount
    });
    
    // Update students' isSupervised status
    if (group?.member_ids) {
      for (const memberId of group.member_ids) {
        const student = Object.values(students).find(s => s.student_id === memberId);
        if (student) {
          // Students will see the change on next login
        }
      }
    }
    
    setSelectedRequest(null);
    setResponse('');
    setProcessing(false);
    toast.success('Request accepted successfully!');
    loadData(currentUser);
  };

  const handleReject = async (request) => {
    setProcessing(true);
    
    await base44.entities.SupervisionRequest.update(request.id, { 
      status: 'rejected',
      teacher_response: response
    });
    
    setSelectedRequest(null);
    setResponse('');
    setProcessing(false);
    toast.success('Request rejected');
    loadData(currentUser);
  };

  const getGroupStudents = (groupId) => {
    const group = groups[groupId];
    if (!group?.member_ids) return [];
    return group.member_ids.map(id => students[id]).filter(Boolean);
  };

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const acceptedRequests = requests.filter(r => r.status === 'accepted');
  const rejectedRequests = requests.filter(r => r.status === 'rejected');

  if (loading) {
    return (
      <DashboardLayout userType="teacher" currentPage="TeacherRequests">
        <div className="max-w-5xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userType="teacher" currentPage="TeacherRequests">
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Student Requests</h1>
          <p className="text-slate-500 mt-1">Review and manage supervision requests</p>
        </div>

        <Tabs defaultValue="pending">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="pending" className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Pending ({pendingRequests.length})
            </TabsTrigger>
            <TabsTrigger value="accepted" className="flex items-center gap-2">
              <Check className="w-4 h-4" />
              Accepted ({acceptedRequests.length})
            </TabsTrigger>
            <TabsTrigger value="rejected" className="flex items-center gap-2">
              <X className="w-4 h-4" />
              Rejected ({rejectedRequests.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            {pendingRequests.length === 0 ? (
              <Card className="p-12 text-center">
                <Send className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No pending requests</h3>
                <p className="text-slate-500">New supervision requests will appear here</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {pendingRequests.map((req, idx) => {
                  const proposal = proposals[req.proposal_id];
                  const groupStudents = getGroupStudents(req.group_id);
                  
                  return (
                    <motion.div
                      key={req.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                    >
                      <Card className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <Badge className="bg-amber-100 text-amber-700">
                            <Clock className="w-3 h-3 mr-1" />
                            Pending Review
                          </Badge>
                          <span className="text-sm text-slate-400">
                            {format(new Date(req.created_date), 'MMM d, yyyy')}
                          </span>
                        </div>

                        {proposal && (
                          <div className="mb-4">
                            <h3 className="text-lg font-semibold text-slate-900 mb-1">
                              {proposal.title}
                            </h3>
                            <p className="text-slate-500 text-sm line-clamp-2">
                              {proposal.description}
                            </p>
                            <div className="flex gap-2 mt-2">
                              <Badge variant="outline">
                                {proposal.project_type === 'thesis' ? 'Thesis' : 'Project'}
                              </Badge>
                              {proposal.field && (
                                <Badge variant="secondary" className="bg-blue-50 text-blue-700">
                                  {proposal.field}
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}

                        <div className="mb-4">
                          <p className="text-xs text-slate-400 mb-2 flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            Group Members ({groupStudents.length})
                          </p>
                          <div className="flex items-center gap-3">
                            {groupStudents.map((student) => (
                              <div key={student.id} className="flex items-center gap-2">
                                <Avatar className="w-8 h-8">
                                  <AvatarImage src={student.profile_photo} />
                                  <AvatarFallback className="text-xs bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                                    {student.full_name?.charAt(0)}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="text-sm text-slate-700">{student.full_name}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {req.message && (
                          <div className="bg-slate-50 rounded-xl p-4 mb-4">
                            <p className="text-sm text-slate-600 italic">"{req.message}"</p>
                          </div>
                        )}

                        <div className="flex gap-3 pt-4 border-t border-slate-100">
                          {proposal && (
                            <Button
                              variant="outline"
                              onClick={() => setSelectedProposal(proposal)}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View Full Proposal
                            </Button>
                          )}
                          <Button
                            onClick={() => {
                              setSelectedRequest(req);
                              setResponse('');
                            }}
                            className="bg-green-500 hover:bg-green-600"
                          >
                            <Check className="w-4 h-4 mr-2" />
                            Accept
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setSelectedRequest({ ...req, action: 'reject' });
                              setResponse('');
                            }}
                            className="text-red-500 border-red-200 hover:bg-red-50"
                          >
                            <X className="w-4 h-4 mr-2" />
                            Reject
                          </Button>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="accepted">
            {acceptedRequests.length === 0 ? (
              <Card className="p-12 text-center">
                <Check className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No accepted requests</h3>
              </Card>
            ) : (
              <div className="space-y-4">
                {acceptedRequests.map((req) => {
                  const proposal = proposals[req.proposal_id];
                  return (
                    <Card key={req.id} className="p-6 border-green-200 bg-green-50">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-slate-900">{proposal?.title}</h3>
                          <p className="text-sm text-slate-500">{proposal?.field}</p>
                        </div>
                        <Badge className="bg-green-100 text-green-700">Accepted</Badge>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="rejected">
            {rejectedRequests.length === 0 ? (
              <Card className="p-12 text-center">
                <X className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No rejected requests</h3>
              </Card>
            ) : (
              <div className="space-y-4">
                {rejectedRequests.map((req) => {
                  const proposal = proposals[req.proposal_id];
                  return (
                    <Card key={req.id} className="p-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-slate-900">{proposal?.title}</h3>
                          {req.teacher_response && (
                            <p className="text-sm text-slate-500 mt-1">Reason: {req.teacher_response}</p>
                          )}
                        </div>
                        <Badge className="bg-red-100 text-red-700">Rejected</Badge>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Accept/Reject Dialog */}
        <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {selectedRequest?.action === 'reject' ? 'Reject Request' : 'Accept Request'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-slate-600">
                {selectedRequest?.action === 'reject' 
                  ? 'Provide a reason for rejection (optional):'
                  : 'Add a message to the students (optional):'}
              </p>
              <Textarea
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                placeholder={selectedRequest?.action === 'reject' 
                  ? 'e.g., Topic doesn\'t align with my research...'
                  : 'e.g., Looking forward to working with you...'}
                className="min-h-[100px]"
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedRequest(null)}>
                Cancel
              </Button>
              {selectedRequest?.action === 'reject' ? (
                <Button 
                  onClick={() => handleReject(selectedRequest)}
                  disabled={processing}
                  className="bg-red-500 hover:bg-red-600"
                >
                  {processing && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  Reject
                </Button>
              ) : (
                <Button 
                  onClick={() => handleAccept(selectedRequest)}
                  disabled={processing}
                  className="bg-green-500 hover:bg-green-600"
                >
                  {processing && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  Accept
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Proposal View Dialog */}
        <Dialog open={!!selectedProposal} onOpenChange={() => setSelectedProposal(null)}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedProposal?.title}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Badge variant="outline">
                  {selectedProposal?.project_type === 'thesis' ? 'Thesis' : 'Project'}
                </Badge>
                {selectedProposal?.field && (
                  <Badge variant="secondary">{selectedProposal.field}</Badge>
                )}
              </div>
              <div>
                <h4 className="font-medium text-slate-900 mb-2">Description</h4>
                <p className="text-slate-600">{selectedProposal?.description}</p>
              </div>
              {selectedProposal?.full_proposal && (
                <div>
                  <h4 className="font-medium text-slate-900 mb-2">Full Proposal</h4>
                  <div className="bg-slate-50 rounded-xl p-4 whitespace-pre-wrap text-sm text-slate-600 max-h-[400px] overflow-y-auto">
                    {selectedProposal.full_proposal}
                  </div>
                </div>
              )}
              {selectedProposal?.keywords?.length > 0 && (
                <div>
                  <h4 className="font-medium text-slate-900 mb-2">Keywords</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedProposal.keywords.map((kw, idx) => (
                      <Badge key={idx} variant="secondary">{kw}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}