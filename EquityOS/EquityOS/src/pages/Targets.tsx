import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

interface Target {
  id: number;
  name: string;
  industry: string | null;
  description: string | null;
  website: string | null;
  revenue_estimate: number | null;
  funding_stage: string | null;
  ai_score: number | null;
  score_reasoning: string | null;
  status: string;
}

interface TargetFormData {
  name: string;
  industry: string;
  description: string;
  website: string;
  revenue_estimate: string;
  funding_stage: string;
}

function Targets() {
  const [targets, setTargets] = useState<Target[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [scoringTargetId, setScoringTargetId] = useState<number | null>(null);
  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({});
  const [formData, setFormData] = useState<TargetFormData>({
    name: '',
    industry: '',
    description: '',
    website: '',
    revenue_estimate: '',
    funding_stage: ''
  });

  useEffect(() => {
    fetchTargets();
  }, []);

  const fetchTargets = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/targets', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTargets(response.data);
    } catch (error) {
      console.error('Error fetching targets:', error);
    }
  };

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};
    
    if (!formData.name.trim()) {
      errors.name = 'Company name is required';
    }
    
    if (formData.website && !isValidUrl(formData.website)) {
      errors.website = 'Please enter a valid URL (e.g., https://example.com)';
    }
    
    if (formData.revenue_estimate && isNaN(parseFloat(formData.revenue_estimate))) {
      errors.revenue_estimate = 'Please enter a valid number';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (formErrors[name]) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem('token');
      const payload = {
        name: formData.name.trim(),
        industry: formData.industry.trim() || null,
        description: formData.description.trim() || null,
        website: formData.website.trim() || null,
        revenue_estimate: formData.revenue_estimate ? parseFloat(formData.revenue_estimate) : null,
        funding_stage: formData.funding_stage.trim() || null
      };
      
      await axios.post('/api/targets', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setFormData({
        name: '',
        industry: '',
        description: '',
        website: '',
        revenue_estimate: '',
        funding_stage: ''
      });
      setShowForm(false);
      fetchTargets();
    } catch (error) {
      console.error('Error creating target:', error);
      alert('Failed to create target company. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleScoreWithAI = async (targetId: number) => {
    setScoringTargetId(targetId);
    
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/targets/${targetId}/score`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      fetchTargets();
    } catch (error) {
      console.error('Error scoring target:', error);
      alert('Failed to score target company. Please try again.');
    } finally {
      setScoringTargetId(null);
    }
  };

  const formatRevenue = (revenue: number | null): string => {
    if (!revenue) return 'N/A';
    if (revenue >= 1000000) return `$${(revenue / 1000000).toFixed(1)}M`;
    if (revenue >= 1000) return `$${(revenue / 1000).toFixed(1)}K`;
    return `$${revenue}`;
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
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold">Acquisition Targets</h2>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
          >
            {showForm ? 'Cancel' : '+ Add Target'}
          </button>
        </div>

        {showForm && (
          <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
            <h3 className="text-xl font-bold mb-4">Add New Target Company</h3>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Company Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter company name"
                  />
                  {formErrors.name && (
                    <p className="text-red-500 text-sm mt-1">{formErrors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Industry
                  </label>
                  <input
                    type="text"
                    name="industry"
                    value={formData.industry}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Technology, Healthcare"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Website
                  </label>
                  <input
                    type="text"
                    name="website"
                    value={formData.website}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.website ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="https://example.com"
                  />
                  {formErrors.website && (
                    <p className="text-red-500 text-sm mt-1">{formErrors.website}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Revenue Estimate ($)
                  </label>
                  <input
                    type="text"
                    name="revenue_estimate"
                    value={formData.revenue_estimate}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.revenue_estimate ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="e.g., 5000000"
                  />
                  {formErrors.revenue_estimate && (
                    <p className="text-red-500 text-sm mt-1">{formErrors.revenue_estimate}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Funding Stage
                  </label>
                  <select
                    name="funding_stage"
                    value={formData.funding_stage}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select funding stage</option>
                    <option value="Seed">Seed</option>
                    <option value="Series A">Series A</option>
                    <option value="Series B">Series B</option>
                    <option value="Series C">Series C</option>
                    <option value="Series D+">Series D+</option>
                    <option value="Private">Private</option>
                    <option value="Public">Public</option>
                  </select>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Brief description of the company and why it's a target"
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setFormData({
                      name: '',
                      industry: '',
                      description: '',
                      website: '',
                      revenue_estimate: '',
                      funding_stage: ''
                    });
                    setFormErrors({});
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold transition-colors ${
                    isSubmitting ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700'
                  }`}
                >
                  {isSubmitting ? 'Adding...' : 'Add Target'}
                </button>
              </div>
            </form>
          </div>
        )}

        {targets.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow text-center">
            <p className="text-gray-600">No acquisition targets yet. Add your first target to get started.</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Industry</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Revenue</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Funding Stage</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">AI Score</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {targets.map((target) => (
                  <tr key={target.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">{target.name}</div>
                        {target.website && (
                          <a 
                            href={target.website} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline"
                          >
                            Visit website
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {target.industry || <span className="text-gray-400">N/A</span>}
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {formatRevenue(target.revenue_estimate)}
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {target.funding_stage || <span className="text-gray-400">N/A</span>}
                    </td>
                    <td className="px-6 py-4">
                      {target.ai_score !== null ? (
                        <div className="flex items-center space-x-2">
                          <span className={`px-3 py-1 rounded-full font-semibold ${
                            target.ai_score >= 80 ? 'bg-green-100 text-green-800' :
                            target.ai_score >= 60 ? 'bg-blue-100 text-blue-800' :
                            target.ai_score >= 40 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {target.ai_score}/100
                          </span>
                          {target.score_reasoning && (
                            <button
                              className="text-blue-600 hover:text-blue-800 text-sm"
                              title={target.score_reasoning}
                            >
                              ℹ️
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">Not scored</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded capitalize">
                        {target.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {target.ai_score === null && (
                        <button
                          onClick={() => handleScoreWithAI(target.id)}
                          disabled={scoringTargetId === target.id}
                          className={`px-4 py-2 bg-purple-600 text-white text-sm rounded-lg font-semibold transition-colors ${
                            scoringTargetId === target.id 
                              ? 'opacity-50 cursor-not-allowed' 
                              : 'hover:bg-purple-700'
                          }`}
                        >
                          {scoringTargetId === target.id ? (
                            <span className="flex items-center">
                              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Scoring...
                            </span>
                          ) : (
                            '✨ Score with AI'
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Targets;
