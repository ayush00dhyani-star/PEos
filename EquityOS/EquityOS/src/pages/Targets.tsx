import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useCompanies } from '../hooks/useCompanies';
import { CompanyForm } from '../components/CompanyForm';
import { CompanyCard } from '../components/CompanyCard';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';

const queryClient = new QueryClient();

function Targets() {
  const [showForm, setShowForm] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [industryFilter, setIndustryFilter] = useState('all');
  
  const { data: companies, isLoading, error } = useCompanies();

  const filteredCompanies = companies?.filter(company => {
    const matchesSearch = company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         company.industry.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || company.status === statusFilter;
    const matchesIndustry = industryFilter === 'all' || company.industry === industryFilter;
    
    return matchesSearch && matchesStatus && matchesIndustry;
  }) || [];

  const handleFormSuccess = () => {
    setShowForm(false);
  };

  const handleFormCancel = () => {
    setShowForm(false);
  };

  const handleViewDetails = (company: any) => {
    setSelectedCompany(company);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card>
          <CardContent>
            <div className="text-center">
              <h2 className="text-xl font-semibold text-red-600 mb-2">Error Loading Companies</h2>
              <p className="text-gray-600">Please check your connection and try again.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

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
                <Link to="/targets" className="text-gray-900 font-medium">Acquisition Targets</Link>
                <Link to="/portfolio" className="text-gray-700 hover:text-gray-900 font-medium">Portfolio</Link>
                <Link to="/dcf" className="text-gray-700 hover:text-gray-900 font-medium">DCF Calculator</Link>
              </div>
            </div>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Acquisition Targets</h2>
              <p className="text-gray-600 mt-1">Find and score acquisition targets with AI</p>
            </div>
            <Button onClick={() => setShowForm(true)}>
              + Add Target
            </Button>
          </div>

          {showForm && (
            <div className="mb-8">
              <CompanyForm onSuccess={handleFormSuccess} onCancel={handleFormCancel} />
            </div>
          )}

          {/* Filters */}
          <div className="mb-6">
            <Card>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search companies..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
                    >
                      <option value="all">All Statuses</option>
                      <option value="new">New</option>
                      <option value="scored">Scored</option>
                      <option value="pursuing">Pursuing</option>
                      <option value="rejected">Rejected</option>
                      <option value="acquired">Acquired</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Industry</label>
                    <select
                      value={industryFilter}
                      onChange={(e) => setIndustryFilter(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
                    >
                      <option value="all">All Industries</option>
                      {companies && [...new Set(companies.map(c => c.industry))].map(industry => (
                        <option key={industry} value={industry}>{industry}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </CardContent>
            </div>
          </div>

          {/* Results */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i}>
                  <CardContent>
                    <div className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                      <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredCompanies.length === 0 ? (
            <Card>
              <CardContent>
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🎯</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No companies found</h3>
                  <p className="text-gray-600 mb-6">
                    {searchTerm || statusFilter !== 'all' || industryFilter !== 'all' 
                      ? 'Try adjusting your filters or search terms.'
                      : 'Add your first acquisition target to get started.'
                    }
                  </p>
                  <Button onClick={() => setShowForm(true)}>
                    Add Target Company
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCompanies.map((company) => (
                <CompanyCard
                  key={company.id}
                  company={company}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
          )}

          {/* Company Details Modal */}
          {selectedCompany && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-2xl font-bold text-gray-900">{selectedCompany.name}</h3>
                    <button
                      onClick={() => setSelectedCompany(null)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      ✕
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-600">Industry</label>
                        <p className="text-gray-900">{selectedCompany.industry}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Revenue</label>
                        <p className="text-gray-900">{selectedCompany.revenue?.toLocaleString() || 'N/A'}</p>
                      </div>
                    </div>
                    
                    {selectedCompany.description && (
                      <div>
                        <label className="text-sm font-medium text-gray-600">Description</label>
                        <p className="text-gray-900">{selectedCompany.description}</p>
                      </div>
                    )}
                    
                    {selectedCompany.overall_score && (
                      <div>
                        <label className="text-sm font-medium text-gray-600">AI Analysis</label>
                        <div className="mt-2 space-y-2">
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>Overall Score: {selectedCompany.overall_score}/100</div>
                            <div>Growth: {selectedCompany.growth_score}/100</div>
                            <div>Financial: {selectedCompany.financial_score}/100</div>
                            <div>Market: {selectedCompany.market_score}/100</div>
                          </div>
                          {selectedCompany.reasoning && (
                            <div className="mt-2">
                              <p className="text-sm text-gray-700">{selectedCompany.reasoning}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        <Toaster position="top-right" />
      </div>
    </QueryClientProvider>
  );
}

export default Targets;
