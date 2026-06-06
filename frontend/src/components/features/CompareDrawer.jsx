import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCompareStore } from '../../store/compareStore';
import { Scale, X, ArrowRight, Trash2 } from 'lucide-react';

export default function CompareDrawer() {
  const { colleges, removeCollege, clearCompareList } = useCompareStore();
  const navigate = useNavigate();
  const location = useLocation();

  // Hide the compare tray on compare page itself or when list is empty
  if (location.pathname === '/compare' || colleges.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-2xl p-4 md:p-6 transition-all duration-300">
      <div className="container-app flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left Info */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-800">Compare Colleges</h4>
            <p className="text-xs text-slate-500">
              Select up to 3 colleges to compare side-by-side ({colleges.length} selected)
            </p>
          </div>
        </div>

        {/* Selected College Badges */}
        <div className="flex flex-wrap items-center gap-3 my-2 md:my-0">
          {colleges.map((college) => (
            <div
              key={college._id}
              className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 shadow-sm text-xs font-semibold text-slate-700"
            >
              {college.logo && (
                <img src={college.logo} alt="" className="h-4 w-4 object-contain" />
              )}
              <span className="max-w-[120px] truncate">{college.name}</span>
              <button
                onClick={() => removeCollege(college._id)}
                className="text-slate-400 hover:text-red-500 rounded-full p-0.5"
                title="Remove"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={clearCompareList}
            className="btn btn-ghost btn-sm text-slate-500 hover:text-slate-700 flex items-center gap-1.5 py-2 w-1/3 md:w-auto text-center"
          >
            <Trash2 className="h-4 w-4" />
            Clear
          </button>
          
          <button
            onClick={() => navigate('/compare')}
            className="btn btn-primary btn-sm flex-1 md:flex-initial flex items-center justify-center gap-2 py-2.5 px-6 rounded-xl"
          >
            <span>Compare Now</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
