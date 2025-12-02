import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { db } from '@/services/databaseService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import AuthCard from '@/components/ui/AuthCard';
import { Loader2, Eye, EyeOff, ArrowRight, User, Lock } from 'lucide-react';

export default function TeacherLogin() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    teacher_id: '',
    password: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const teachers = await db.entities.Teacher.filter({ 
        teacher_id: formData.teacher_id 
      });
      
      if (teachers.length === 0) {
        toast.error('Teacher ID not found. Please check your ID or register first.');
        setLoading(false);
        return;
      }

      const teacher = teachers[0];
      
      if (teacher.password_hash !== formData.password) {
        toast.error('Invalid password. Please try again.');
        setLoading(false);
        return;
      }

      localStorage.setItem('currentUser', JSON.stringify(teacher));
      localStorage.setItem('userType', 'teacher');
      
      toast.success('Welcome back!');
      setTimeout(() => {
        navigate(createPageUrl('TeacherDashboard'));
      }, 500);
    } catch (error) {
      console.error('Login error:', error);
      if (error.message) {
        toast.error(`Login failed: ${error.message}`);
      } else {
        toast.error('Login failed. Please check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard 
      title="Teacher Login" 
      subtitle="Welcome back! Sign in to continue"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="teacher_id" className="text-slate-700">Teacher ID</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              id="teacher_id"
              placeholder="Enter your teacher ID"
              value={formData.teacher_id}
              onChange={(e) => setFormData({ ...formData, teacher_id: e.target.value })}
              className="pl-10 h-12 rounded-xl border-slate-200 focus:border-blue-500"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-slate-700">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="pl-10 h-12 rounded-xl border-slate-200 focus:border-blue-500 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl text-base font-medium"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              Sign In
              <ArrowRight className="w-5 h-5 ml-2" />
            </>
          )}
        </Button>

        <p className="text-center text-sm text-slate-500">
          Don't have an account?{' '}
          <Link to={createPageUrl('TeacherRegister')} className="text-blue-600 hover:text-blue-700 font-medium">
            Register
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}