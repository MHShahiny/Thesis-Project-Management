import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
// import { Button } from '@/components/ui/button'; // COMMENTED/DELETED
// import { Card } from '@/components/ui/card';     // COMMENTED/DELETED
import { 
  GraduationCap, 
  Users, 
  BookOpen, 
  MessageSquare, 
  FileText, 
  CheckCircle,
  ArrowRight,
  Sparkles
} from 'lucide-react';

const features = [
  {
    icon: Users,
    title: 'Team Formation',
    description: 'Form groups with up to 3 members for collaborative thesis or project work'
  },
  {
    icon: MessageSquare,
    title: 'Real-time Communication',
    description: 'Built-in chat for team discussions and teacher-student communication'
  },
  {
    icon: FileText,
    title: 'AI-Powered Proposals',
    description: 'Generate and refine research proposals with AI assistance'
  },
  {
    icon: BookOpen,
    title: 'Smart Matching',
    description: 'Get matched with supervisors based on your research interests'
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-indigo-600/10" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-blue-500/20 rounded-full blur-3xl -translate-y-1/2" />
        
        <nav className="relative z-10 max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900 tracking-tight">ThesisHub</span>
            </div>
            
            <div className="flex items-center gap-3">
              <Link to={createPageUrl('StudentLogin')}>
                <button className="p-2 rounded-md font-medium transition-colors text-slate-600 hover:text-slate-900">
                  Student Login
                </button>
              </Link>
              <Link to={createPageUrl('TeacherLogin')}>
                <button className="p-2 rounded-md font-medium transition-colors text-slate-600 hover:text-slate-900">
                  Teacher Login
                </button>
              </Link>
            </div>
          </div>
        </nav>

        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-16 pb-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-8">
              <Sparkles className="w-4 h-4" />
              AI-Powered Academic Management
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-slate-900 tracking-tight leading-tight mb-6">
              Your Thesis Journey,{' '}
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Simplified
              </span>
            </h1>
            
            <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
              Streamline your academic projects from team formation to final submission. 
              Connect with supervisors, collaborate with peers, and achieve more together.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to={createPageUrl('StudentRegister')}>
                <button 
                  className="rounded-md font-medium transition-colors bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-lg px-8 py-6 rounded-xl shadow-lg shadow-blue-500/25 text-white"
                >
                  Get Started as Student
                  <ArrowRight className="w-5 h-5 ml-2 inline-block" />
                </button>
              </Link>
              <Link to={createPageUrl('TeacherRegister')}>
                <button 
                  className="rounded-md font-medium transition-colors text-lg px-8 py-6 rounded-xl border-slate-300 hover:border-slate-400 border bg-white hover:bg-slate-50 text-slate-900"
                >
                  Register as Teacher
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-6 py-24 -mt-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + idx * 0.1 }}
            >
              <div className="rounded-xl border bg-white/80 text-foreground shadow-sm p-6 h-full backdrop-blur border-white/50 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-slate-900 text-lg mb-2">{feature.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* How It Works */}
      <div className="max-w-7xl mx-auto px-6 py-24">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-slate-900 mb-4">How It Works</h2>
          <p className="text-slate-500 max-w-2xl mx-auto">
            From registration to graduation, we guide you through every step
          </p>
        </motion.div>

        <div className="grid md:grid-cols-4 gap-8">
          {[
            { step: '01', title: 'Register', desc: 'Create your student or teacher account' },
            { step: '02', title: 'Form Team', desc: 'Invite partners to join your research group' },
            { step: '03', title: 'Create Proposal', desc: 'Generate AI-powered research proposals' },
            { step: '04', title: 'Get Supervised', desc: 'Connect with matching supervisors' },
          ].map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="text-center"
            >
              <div className="text-5xl font-bold text-blue-100 mb-4">{item.step}</div>
              <h3 className="font-semibold text-slate-900 text-lg mb-2">{item.title}</h3>
              <p className="text-slate-500 text-sm">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-slate-900">ThesisHub</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/admin/login" className="text-sm text-slate-600 hover:text-blue-600">
                Admin Panel
              </Link>
              <p className="text-sm text-slate-500">
                © 2024 Thesis & Project Management Platform. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}