import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useCompareStore } from '../store/compareStore';
import { useAuthStore } from '../store/authStore';
import { Scale, Trash2, X, Plus, Star, Info, Save, GraduationCap, MapPin, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function Compare() {
  const { colleges, removeCollege, clearCompareList, setCompareList } = useCompareStore();
  const { isAuthenticated, saveComparisonSetup } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Save Comparison UI state
  const [comparisonName, setComparisonName] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const ids = searchParams.get('ids');
    if (ids) {
      const fetchComparisonBatch = async () => {
        setLoading(true);
        try {
          const res = await api.get(`/colleges/compare/batch`, { params: { ids } });
          if (res.data.success && res.data.data) {
            setCompareList(res.data.data);
          }
        } catch (err) {
          console.error('Failed to load comparison batch:', err.message);
          toast.error('Failed to load comparison batch');
        } finally {
          setLoading(false);
        }
      };
      fetchComparisonBatch();
    }
  }, [searchParams, setCompareList]);

  const handleSaveSetup = async (e) => {
    e.preventDefault();
    if (!comparisonName.trim()) {
      toast.error('Please enter a name for your comparison board');
      return;
    }
    setSaving(true);
    const collegeIds = colleges.map(c => c._id);
    const res = await saveComparisonSetup(comparisonName.trim(), collegeIds);
    setSaving(false);
    if (res.success) {
      toast.success('Comparison board saved to your dashboard!');
      setComparisonName('');
    } else {
      toast.error(res.error || 'Failed to save comparison');
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  if (colleges.length === 0) {
    return (
      <div className="container-app py-16 flex flex-col items-center justify-center text-center min-h-[calc(100vh-4rem)]">
        <div className="h-16 w-16 bg-slate-50 border border-slate-200 text-slate-400 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
          <Scale className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-800 mb-2">No colleges selected to compare</h2>
        <p className="text-slate-500 text-sm max-w-sm mb-8 leading-relaxed">
          Select colleges from the search directory or detail pages to compare their fee structures, rankings, and placements side-by-side.
        </p>
        <Link to="/colleges" className="btn btn-primary rounded-xl px-6 py-3 font-semibold shadow-md">
          Browse Directory
        </Link>
      </div>
    );
  }

  // Get fees helper
  const getFeesRange = (college) => {
    const fees = college.courses?.map(c => c.annualFees) || [];
    if (fees.length === 0) return 'N/A';
    const min = Math.min(...fees);
    const max = Math.max(...fees);
    if (min === max) return `₹${(min / 100000).toFixed(2)} L/yr`;
    return `₹${(min / 100000).toFixed(2)}L - ${(max / 100000).toFixed(2)}L /yr`;
  };

  return (
    <div className="container-app py-8 min-h-screen">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2">
            <Scale className="h-6 w-6 text-primary-600" />
            Comparison Matrix
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare details, placement statistics, and tuition fees side-by-side (Max 3)
          </p>
        </div>

        <button
          onClick={clearCompareList}
          className="btn btn-ghost btn-sm text-red-600 hover:bg-red-50 flex items-center gap-1.5"
        >
          <Trash2 className="h-4.5 w-4.5" />
          Clear All
        </button>
      </div>

      {/* Save Setup Tool for Logged In Users */}
      {colleges.length >= 1 && (
        <div className="card p-5 bg-white border border-slate-100 mb-8 max-w-xl">
          <h3 className="text-sm font-bold text-slate-800 mb-2">Save Comparison Board</h3>
          {isAuthenticated ? (
            <form onSubmit={handleSaveSetup} className="flex gap-2">
              <input
                type="text"
                value={comparisonName}
                onChange={(e) => setComparisonName(e.target.value)}
                placeholder="E.g. Engineering Packages 2026"
                className="input py-2"
                required
              />
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary rounded-xl px-5 text-sm font-semibold flex items-center gap-1.5 flex-shrink-0"
              >
                <Save className="h-4 w-4" />
                <span>Save</span>
              </button>
            </form>
          ) : (
            <p className="text-xs text-slate-400">
              Want to retrieve this comparison board later?{' '}
              <Link to="/login" className="font-bold text-primary-600 hover:underline">
                Log in
              </Link>{' '}
              to save comparison setups to your profile dashboard.
            </p>
          )}
        </div>
      )}

      {/* Comparison Grid */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
        <table className="w-full text-left border-collapse table-fixed min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-200">
              {/* Parameter name column */}
              <th className="p-6 bg-slate-50/50 w-64 border-r border-slate-100 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Parameter
              </th>
              
              {/* Colleges headers */}
              {colleges.map((college) => (
                <th key={college._id} className="p-6 relative border-r border-slate-100">
                  
                  {/* Remove cross */}
                  <button
                    onClick={() => removeCollege(college._id)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-red-500 rounded-full p-1 bg-slate-100/50 hover:bg-red-50"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  <div className="space-y-3">
                    {college.logo && (
                      <div className="h-12 w-12 rounded-xl bg-slate-50 p-1 flex items-center justify-center border border-slate-200">
                        <img src={college.logo} alt="logo" className="max-h-full max-w-full object-contain" />
                      </div>
                    )}
                    <h3 className="text-base font-bold text-slate-800 line-clamp-2">
                      {college.name}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{college.location.city}, {college.location.state}</span>
                    </div>
                  </div>
                </th>
              ))}

              {/* Empty slot placeholder for adding more */}
              {colleges.length < 3 && (
                <th className="p-6 bg-slate-50/20 text-center">
                  <div className="flex flex-col items-center justify-center py-6">
                    <div className="h-10 w-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                      <Plus className="h-5 w-5" />
                    </div>
                    <Link to="/colleges" className="text-xs font-semibold text-primary-600 hover:text-primary-700 hover:underline">
                      Add College
                    </Link>
                  </div>
                </th>
              )}
            </tr>
          </thead>
          
          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            
            {/* ESTABLISHED YEAR */}
            <tr>
              <td className="p-5 bg-slate-50/50 font-semibold text-slate-600 border-r border-slate-100">
                Established Year
              </td>
              {colleges.map(c => (
                <td key={c._id} className="p-5 font-medium text-slate-800 border-r border-slate-100">
                  {c.establishedYear || 'N/A'}
                </td>
              ))}
              {colleges.length < 3 && <td className="p-5 bg-slate-50/20" />}
            </tr>

            {/* RATINGS */}
            <tr>
              <td className="p-5 bg-slate-50/50 font-semibold text-slate-600 border-r border-slate-100">
                Ratings & Reviews
              </td>
              {colleges.map(c => (
                <td key={c._id} className="p-5 border-r border-slate-100">
                  <div className="flex items-center gap-1">
                    <div className="flex items-center gap-0.5 text-amber-500 font-bold bg-amber-50 px-2 py-0.5 rounded-md">
                      <Star className="h-3.5 w-3.5 fill-amber-500 stroke-amber-500" />
                      <span>{c.rating > 0 ? c.rating.toFixed(1) : 'New'}</span>
                    </div>
                    <span className="text-xs text-slate-400 font-semibold">({c.reviewsCount} reviews)</span>
                  </div>
                </td>
              ))}
              {colleges.length < 3 && <td className="p-5 bg-slate-50/20" />}
            </tr>

            {/* FEES RANGE */}
            <tr>
              <td className="p-5 bg-slate-50/50 font-semibold text-slate-600 border-r border-slate-100">
                Tuition Fees
              </td>
              {colleges.map(c => (
                <td key={c._id} className="p-5 font-bold text-slate-800 border-r border-slate-100">
                  {getFeesRange(c)}
                </td>
              ))}
              {colleges.length < 3 && <td className="p-5 bg-slate-50/20" />}
            </tr>

            {/* AVG PACKAGE */}
            <tr>
              <td className="p-5 bg-slate-50/50 font-semibold text-slate-600 border-r border-slate-100">
                Average Placement
              </td>
              {colleges.map(c => (
                <td key={c._id} className="p-5 font-bold text-slate-800 border-r border-slate-100">
                  {c.placements?.averagePackage ? `₹${c.placements.averagePackage} LPA` : 'N/A'}
                </td>
              ))}
              {colleges.length < 3 && <td className="p-5 bg-slate-50/20" />}
            </tr>

            {/* HIGHEST PACKAGE */}
            <tr>
              <td className="p-5 bg-slate-50/50 font-semibold text-slate-600 border-r border-slate-100">
                Highest Placement
              </td>
              {colleges.map(c => (
                <td key={c._id} className="p-5 font-bold text-slate-800 border-r border-slate-100">
                  {c.placements?.highestPackage ? `₹${c.placements.highestPackage} LPA` : 'N/A'}
                </td>
              ))}
              {colleges.length < 3 && <td className="p-5 bg-slate-50/20" />}
            </tr>

            {/* RECRUITERS */}
            <tr>
              <td className="p-5 bg-slate-50/50 font-semibold text-slate-600 border-r border-slate-100">
                Top Recruiters
              </td>
              {colleges.map(c => (
                <td key={c._id} className="p-5 border-r border-slate-100">
                  <div className="flex flex-wrap gap-1">
                    {c.placements?.topRecruiters?.slice(0, 4).map((r, i) => (
                      <span key={i} className="bg-slate-100 text-slate-600 font-semibold text-[10px] uppercase rounded px-2 py-0.5">
                        {r}
                      </span>
                    )) || 'N/A'}
                  </div>
                </td>
              ))}
              {colleges.length < 3 && <td className="p-5 bg-slate-50/20" />}
            </tr>

            {/* COURSES */}
            <tr>
              <td className="p-5 bg-slate-50/50 font-semibold text-slate-600 border-r border-slate-100">
                Courses Offered
              </td>
              {colleges.map(c => (
                <td key={c._id} className="p-5 border-r border-slate-100 text-xs leading-relaxed text-slate-600">
                  <ul className="list-disc pl-4 space-y-1">
                    {c.courses?.slice(0, 5).map((course, i) => (
                      <li key={i}>{course.name}</li>
                    ))}
                    {c.courses?.length > 5 && <li className="text-primary-600 font-semibold">+{c.courses.length - 5} more</li>}
                  </ul>
                </td>
              ))}
              {colleges.length < 3 && <td className="p-5 bg-slate-50/20" />}
            </tr>

          </tbody>
        </table>
      </div>
      
    </div>
  );
}
