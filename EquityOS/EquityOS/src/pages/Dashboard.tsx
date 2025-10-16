import { useState } from 'react';
import { Link } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import ChatSidebar from '../components/ChatSidebar';
import { DashboardStats } from '../components/DashboardStats';
import { ChartIndustry } from '../components/ChartIndustry';
import { ChartFunnel } from '../components/ChartFunnel';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

const queryClient = new QueryClient();

function Dashboard() {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-gray-900">PE-AI Command</h1>
              </div>
              <div className="flex items-center space-x-8">
                <Link to="/dashboard" className="text-gray-700 hover:text-gray-900 font-medium">Dashboard</Link>
                <Link to="/targets" className="text-gray-700 hover:text-gray-900 font-medium">Acquisition Targets</Link>
                <Link to="/portfolio" className="text-gray-700 hover:text-gray-900 font-medium">Portfolio</Link>
                <Link to="/dcf" className="text-gray-700 hover:text-gray-900 font-medium">DCF Calculator</Link>
                <Button variant="ghost" onClick={() => setChatOpen(true)}>
                  AI Chat
                </Button>
              </div>
            </div>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome to PE-AI Command</h2>
            <p className="text-gray-600">Your AI-powered private equity operating system</p>
          </div>
          
          {/* Stats Cards */}
          <div className="mb-8">
            <DashboardStats />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <ChartIndustry />
            <ChartFunnel />
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card hover onClick={() => window.location.href = '/targets'}>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl mb-3">🎯</div>
                  <h3 className="text-lg font-semibold mb-2">Acquisition Engine</h3>
                  <p className="text-gray-600 text-sm">Find and score acquisition targets with AI</p>
                </div>
              </CardContent>
            </Card>
            
            <Card hover onClick={() => window.location.href = '/portfolio'}>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl mb-3">📈</div>
                  <h3 className="text-lg font-semibold mb-2">Growth Engine</h3>
                  <p className="text-gray-600 text-sm">Monitor and grow portfolio companies</p>
                </div>
              </CardContent>
            </Card>
            
            <Card hover onClick={() => window.location.href = '/dcf'}>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl mb-3">💰</div>
                  <h3 className="text-lg font-semibold mb-2">DCF Valuation</h3>
                  <p className="text-gray-600 text-sm">Build financial models and valuations</p>
                </div>
              </CardContent>
            </Card>
            
            <Card hover>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl mb-3">🚀</div>
                  <h3 className="text-lg font-semibold mb-2">Exit Engine</h3>
                  <p className="text-gray-600 text-sm">Optimize timing and maximize sale value</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions Buttons */}
          <Card>
            <CardContent>
              <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button onClick={() => setChatOpen(true)}>
                  Open AI Chat
                </Button>
                <Button variant="outline" onClick={() => window.location.href = '/targets'}>
                  Add Target Company
                </Button>
                <Button variant="outline" onClick={() => window.location.href = '/dcf'}>
                  Run DCF Model
                </Button>
                <Button variant="outline" onClick={() => window.location.href = '/portfolio'}>
                  View Portfolio
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <ChatSidebar isOpen={chatOpen} onClose={() => setChatOpen(false)} />
        <Toaster position="top-right" />
      </div>
    </QueryClientProvider>
  );
}

export default Dashboard;
