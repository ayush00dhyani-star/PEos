import { useState } from 'react';
import { Link } from 'react-router-dom';
import ChatSidebar from '../components/ChatSidebar';

function Dashboard() {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-900 text-white p-4">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">PE Command</h1>
          <div className="space-x-4">
            <Link to="/dashboard" className="hover:underline">Dashboard</Link>
            <Link to="/targets" className="hover:underline">Acquisition Targets</Link>
            <Link to="/portfolio" className="hover:underline">Portfolio</Link>
            <Link to="/dcf" className="hover:underline">DCF Calculator</Link>
            <button onClick={() => setChatOpen(true)} className="hover:underline">AI Chat</button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto p-8">
        <h2 className="text-3xl font-bold mb-6">Welcome to PE Command</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Link to="/targets" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <h3 className="text-xl font-bold mb-2 text-blue-900">Acquisition Engine</h3>
            <p className="text-gray-600">Find and score acquisition targets with AI</p>
          </Link>
          
          <Link to="/portfolio" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <h3 className="text-xl font-bold mb-2 text-blue-900">Growth Engine</h3>
            <p className="text-gray-600">Monitor and grow portfolio companies</p>
          </Link>
          
          <Link to="/dcf" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <h3 className="text-xl font-bold mb-2 text-blue-900">DCF Valuation</h3>
            <p className="text-gray-600">Build financial models and valuations</p>
          </Link>
          
          <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <h3 className="text-xl font-bold mb-2 text-blue-900">Exit Engine</h3>
            <p className="text-gray-600">Optimize timing and maximize sale value</p>
          </div>
        </div>

        <div className="mt-8 bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-bold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button onClick={() => setChatOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              Open AI Chat
            </button>
            <Link to="/targets" className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-center">
              Add Target Company
            </Link>
            <Link to="/dcf" className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 text-center">
              Run DCF Model
            </Link>
            <Link to="/portfolio" className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 text-center">
              View Portfolio
            </Link>
          </div>
        </div>
      </div>

      <ChatSidebar isOpen={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
}

export default Dashboard;
