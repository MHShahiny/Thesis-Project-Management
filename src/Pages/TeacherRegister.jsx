import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { db } from '@/services/databaseService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import AuthCard from '@/components/ui/AuthCard';
import { Loader2, Eye, EyeOff, ArrowRight, User, Plus, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function TeacherRegister() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [newTopic, setNewTopic] = useState('');
  const [formData, setFormData] = useState({
    teacher_id: '',
    full_name: '',
    email: '',
    department: '',
    research_field: '',
    accepted_topics: [],
    max_students: 10,
    password: '',
    confirm_password: ''
  });

  const addTopic = () => {
    if (newTopic.trim() && !formData.accepted_topics.includes(newTopic.trim())) {
      setFormData({
        ...formData,
        accepted_topics: [...formData.accepted_topics, newTopic.trim()]
      });
      setNewTopic('');
    }
  };

  const removeTopic = (topic) => {
    setFormData({
      ...formData,
      accepted_topics: formData.accepted_topics.filter(t => t !== topic)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirm_password) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const existing = await db.entities.Teacher.filter({ teacher_id: formData.teacher_id });
      if (existing.length > 0) {
        toast.error('Teacher ID already registered. Please use a different ID or login.');
        return;
      }

      // Check if email already exists
      if (formData.email) {
        const existingEmail = await db.entities.Teacher.filter({ email: formData.email });
        if (existingEmail.length > 0) {
          toast.error('Email already registered. Please use a different email.');
          return;
        }
      }

      await db.entities.Teacher.create({
        teacher_id: formData.teacher_id,
        full_name: formData.full_name,
        email: formData.email,
        department: formData.department,
        research_field: formData.research_field,
        accepted_topics: formData.accepted_topics,
        max_students: parseInt(formData.max_students),
        password_hash: formData.password,
        profile_photo: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(formData.full_name)}`,
        publications: [],
        current_students_count: 0,
        status: 'active'
      });

      toast.success('Registration successful! Redirecting to login...');
      setTimeout(() => {
        navigate(createPageUrl('TeacherLogin'));
      }, 1500);
    } catch (error) {
      console.error('Registration error:', error);
      toast.error(error.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard 
      title="Teacher Registration" 
      subtitle="Create your supervisor account"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="teacher_id" className="text-slate-700">Teacher ID</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              id="teacher_id"
              placeholder="Enter your teacher ID"
              value={formData.teacher_id}
              onChange={(e) => setFormData({ ...formData, teacher_id: e.target.value })}
              className="pl-10 h-11 rounded-xl border-slate-200 focus:border-blue-500"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="full_name" className="text-slate-700">Full Name</Label>
            <Input
              id="full_name"
              placeholder="Your name"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="h-11 rounded-xl border-slate-200 focus:border-blue-500"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-700">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="h-11 rounded-xl border-slate-200 focus:border-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="department" className="text-slate-700">Department</Label>
            <Input
              id="department"
              placeholder="e.g., CS"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="h-11 rounded-xl border-slate-200 focus:border-blue-500"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="research_field" className="text-slate-700">Research Field</Label>
            <Input
              id="research_field"
              placeholder="e.g., AI, ML"
              value={formData.research_field}
              onChange={(e) => setFormData({ ...formData, research_field: e.target.value })}
              className="h-11 rounded-xl border-slate-200 focus:border-blue-500"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-slate-700">Interested Topics</Label>
          <div className="flex gap-2">
            <Input
              placeholder="Add a topic"
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTopic())}
              className="h-11 rounded-xl border-slate-200 focus:border-blue-500"
            />
            <Button type="button" onClick={addTopic} className="h-11 px-4 rounded-xl">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          {formData.accepted_topics.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.accepted_topics.map((topic, idx) => (
                <Badge key={idx} variant="secondary" className="bg-blue-50 text-blue-700 pl-3 pr-1 py-1">
                  {topic}
                  <button onClick={() => removeTopic(topic)} className="ml-1 p-0.5 hover:bg-blue-200 rounded">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="max_students" className="text-slate-700">Max Students</Label>
          <Input
            id="max_students"
            type="number"
            min="1"
            max="50"
            value={formData.max_students}
            onChange={(e) => setFormData({ ...formData, max_students: e.target.value })}
            className="h-11 rounded-xl border-slate-200 focus:border-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="password" className="text-slate-700">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="h-11 rounded-xl border-slate-200 focus:border-blue-500 pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm_password" className="text-slate-700">Confirm</Label>
            <Input
              id="confirm_password"
              type="password"
              placeholder="Confirm"
              value={formData.confirm_password}
              onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
              className="h-11 rounded-xl border-slate-200 focus:border-blue-500"
              required
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full h-11 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl text-base font-medium"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Create Account <ArrowRight className="w-5 h-5 ml-2" /></>}
        </Button>

        <p className="text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to={createPageUrl('TeacherLogin')} className="text-blue-600 hover:text-blue-700 font-medium">
            Sign in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}