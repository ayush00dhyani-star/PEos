import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

interface Company {
  id: number;
  name: string;
  industry: string;
  current_revenue: number | null;
  health_score: number | null;
}

function Portfolio() {
  const [companies, setCompanies] = useState<Company[]>([]);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/portfolio', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCompanies(response.data);
    } catch (error) {
      console.error('Error fetching portfolio:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-900 text-white p-4">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">PE Command</h1>
          <div className="space-x-4">
            <Link to="/dashboard" className="hover:underline">Dashboard</Link>
            <Link to="/targets" className="hover:underline">Acquisition Targets</Link>
            <Link to="/portfolio" className="hover:underline">Portfolio</Link>
          </div>
        </div>
      </nav>

      <div className="container mx-auto p-8">
        <h2 className="text-3xl font-bold mb-6">Portfolio Companies</h2>
        
        {companies.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow text-center">
            <p className="text-gray-600">No portfolio companies yet. Your acquired companies will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {companies.map((company) => (
              <div key={company.id} className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-xl font-bold mb-2">{company.name}</h3>
                <p className="text-gray-600 mb-4">{company.industry}</p>
                {company.health_score && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Health Score</span>
                    <span className={`px-3 py-1 rounded ${company.health_score >= 70 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {company.health_score}/100
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Portfolio;
