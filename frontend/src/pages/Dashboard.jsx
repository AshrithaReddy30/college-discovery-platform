import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Bookmark, LayoutDashboard, Settings, Scale, Trash2, MapPin, Loader2, ArrowRight } from 'lucide-react';
import CollegeCard from '../components/features/CollegeCard';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user, isAuthenticated, loading, savedBookmarks, savedComparisons, fetchSavedData, deleteComparisonSetup } = useAuthStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('bookmarks');

  useEffect(() => {
    if (!isAuthenticated && !loading) {
      navigate('/login');
    } else if (isAuthenticated) {
      fetchSavedData();
    }
  }, [isAuthenticated, loading, navigate, fetchSavedData]);

  const handleDeleteComparison = async (id) => {
    const res = await deleteComparisonSetup(id);
    if (res?.success) {
      toast.success('Comparison deleted');
    } else {
      toast.error(res?.error || 'Failed to delete');
    }
  };

  if (loading || !user) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-50 py-8">
      <div className="container-app">
        {/* Profile Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 mb-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="h-24 w-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold shadow-md">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-2xl font-bold text-slate-900">{user.name}</h1>
            <p className="text-slate-500">{user.email}</p>
            <div className="mt-4 flex flex-wrap justify-center sm:justify-start gap-3">
              <div className="badge badge-primary px-3 py-1 text-sm">
                <Bookmark className="w-4 h-4 mr-1" />
                {savedBookmarks.length} Bookmarks
              </div>
              <div className="badge badge-amber px-3 py-1 text-sm">
                <Scale className="w-4 h-4 mr-1" />
                {savedComparisons.length} Comparisons
              </div>
            </div>
          </div>
          <button className="btn btn-outline sm:self-start">
            <Settings className="w-4 h-4 mr-2" />
            Edit Profile
          </button>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="border-b border-slate-200 px-2 sm:px-6 flex overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setActiveTab('bookmarks')}
              className={`flex items-center gap-2 px-4 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'bookmarks'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              Saved Colleges
            </button>
            <button
              onClick={() => setActiveTab('comparisons')}
              className={`flex items-center gap-2 px-4 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'comparisons'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              <Scale className="w-4 h-4" />
              Saved Comparisons
            </button>
          </div>

          <div className="p-6 sm:p-8 bg-slate-50/50 min-h-[400px]">
            {activeTab === 'bookmarks' && (
              <div>
                {savedBookmarks.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {savedBookmarks.map((college) => (
                      <CollegeCard key={college._id} college={college} />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center py-16 px-4">
                    <div className="h-20 w-20 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-300 mb-4">
                      <Bookmark className="h-10 w-10" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">No bookmarks yet</h3>
                    <p className="text-slate-500 max-w-sm mb-6">
                      You haven't saved any colleges. Browse our directory and tap the bookmark icon to save favorites here.
                    </p>
                    <Link to="/colleges" className="btn btn-primary">
                      Browse Colleges
                    </Link>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'comparisons' && (
              <div>
                {savedComparisons.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {savedComparisons.map((comp) => (
                      <div key={comp._id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-lg font-bold text-slate-800">{comp.name}</h3>
                            <p className="text-xs text-slate-400 mt-1">
                              Saved on {new Date(comp.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </p>
                          </div>
                          <button
                            onClick={() => handleDeleteComparison(comp._id)}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Comparison"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                        
                        <div className="space-y-3 mb-5">
                          {comp.colleges.map((col, idx) => (
                            <div key={col._id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                                {idx + 1}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-slate-800 truncate">{col.name}</p>
                                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                  <MapPin className="w-3 h-3" />
                                  {col.location.city}, {col.location.state}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        <Link
                          to={`/compare?ids=${comp.colleges.map(c => c._id).join(',')}`}
                          className="btn btn-outline w-full"
                        >
                          View Comparison Matrix <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center py-16 px-4">
                    <div className="h-20 w-20 bg-amber-50 rounded-full flex items-center justify-center text-amber-300 mb-4">
                      <Scale className="h-10 w-10" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">No saved comparisons</h3>
                    <p className="text-slate-500 max-w-sm mb-6">
                      Create comparison lists to evaluate colleges side-by-side and save them for later.
                    </p>
                    <Link to="/colleges" className="btn btn-primary">
                      Start Comparing
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
