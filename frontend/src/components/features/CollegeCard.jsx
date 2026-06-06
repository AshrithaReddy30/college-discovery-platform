import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Star, Scale, MapPin, IndianRupee, Briefcase } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useCompareStore } from '../../store/compareStore';
import toast from 'react-hot-toast';

export default function CollegeCard({ college }) {
  const { isAuthenticated, savedBookmarks, toggleBookmark } = useAuthStore();
  const { colleges: compareList, addCollege, removeCollege, isInCompare } = useCompareStore();

  const isBookmarked = savedBookmarks.some(c => c._id === college._id);
  const isCompared = isInCompare(college._id);

  const handleBookmarkToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Please log in to bookmark colleges');
      return;
    }
    const res = await toggleBookmark(college._id);
    if (res.success) {
      toast.success(res.isBookmarked ? 'College bookmarked' : 'Bookmark removed');
    } else {
      toast.error(res.error || 'Failed to update bookmark');
    }
  };

  const handleCompareToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isCompared) {
      removeCollege(college._id);
      toast.success('Removed from comparison list');
    } else {
      const res = addCollege(college);
      if (res.success) {
        toast.success('Added to comparison list');
      } else {
        toast.error(res.error);
      }
    }
  };

  // Calculate fees range
  const fees = college.courses?.map(c => c.annualFees) || [];
  const minFees = fees.length > 0 ? Math.min(...fees) : 0;

  return (
    <div className="card card-hover flex flex-col overflow-hidden h-full">
      {/* Cover Image & Toggles */}
      <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
        {college.coverImage ? (
          <img
            src={college.coverImage}
            alt={college.name}
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-slate-200 text-slate-400">
            No Image Available
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 to-transparent" />

        {/* Floating actions */}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          {/* Bookmark Toggle */}
          <button
            onClick={handleBookmarkToggle}
            className={`flex h-9 w-9 items-center justify-center rounded-xl backdrop-blur-md transition-all shadow-sm ${
              isBookmarked
                ? 'bg-red-500 text-white'
                : 'bg-white/85 text-slate-700 hover:bg-white'
            }`}
            title={isBookmarked ? 'Remove Bookmark' : 'Add Bookmark'}
          >
            <Bookmark className="h-4.5 w-4.5" fill={isBookmarked ? 'currentColor' : 'none'} />
          </button>

          {/* Compare Toggle */}
          <button
            onClick={handleCompareToggle}
            className={`flex h-9 w-9 items-center justify-center rounded-xl backdrop-blur-md transition-all shadow-sm ${
              isCompared
                ? 'bg-primary-600 text-white'
                : 'bg-white/85 text-slate-700 hover:bg-white'
            }`}
            title={isCompared ? 'Remove from Compare' : 'Add to Compare'}
          >
            <Scale className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Logo overlay */}
        {college.logo && (
          <div className="absolute bottom-3 left-3 h-12 w-12 rounded-xl bg-white p-1.5 shadow-md border border-slate-100 flex items-center justify-center">
            <img src={college.logo} alt="logo" className="max-h-full max-w-full object-contain" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 mb-2">
          {/* Rating */}
          <div className="flex items-center gap-0.5 text-amber-500 text-xs font-semibold bg-amber-50 px-2 py-0.5 rounded-md">
            <Star className="h-3.5 w-3.5 fill-amber-500 stroke-amber-500" />
            <span>{college.rating > 0 ? college.rating.toFixed(1) : 'New'}</span>
          </div>
          <span className="text-xs text-slate-500">
            ({college.reviewsCount || 0} reviews)
          </span>
        </div>

        <Link
          to={`/colleges/${college.slug}`}
          className="text-base font-bold text-slate-800 line-clamp-1 hover:text-primary-600 transition-colors mb-1"
        >
          {college.name}
        </Link>

        <div className="flex items-center gap-1 text-slate-500 text-xs mb-4">
          <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
          <span>{college.location.city}, {college.location.state}</span>
        </div>

        {/* Highlight Stats */}
        <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 mt-auto">
          <div>
            <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 mb-0.5 uppercase tracking-wider">
              <IndianRupee className="h-3 w-3" />
              <span>Fees Starts</span>
            </div>
            <p className="text-sm font-bold text-slate-800">
              {minFees > 0 ? `₹${(minFees / 100000).toFixed(2)} Lakhs/yr` : 'N/A'}
            </p>
          </div>
          <div>
            <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 mb-0.5 uppercase tracking-wider">
              <Briefcase className="h-3 w-3" />
              <span>Avg Package</span>
            </div>
            <p className="text-sm font-bold text-slate-800">
              {college.placements?.averagePackage ? `₹${college.placements.averagePackage} LPA` : 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
