import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';
import { useCompareStore } from '../store/compareStore';
import { Bookmark, Star, Scale, MapPin, Calendar, Award, BookOpen, GraduationCap, Briefcase, Plus, Send } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Detail() {
  const { identifier } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, savedBookmarks, toggleBookmark } = useAuthStore();
  const { addCollege, removeCollege, isInCompare } = useCompareStore();

  const [college, setCollege] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Submit Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchCollegeDetails = async () => {
    try {
      const res = await api.get(`/colleges/${identifier}`);
      setCollege(res.data.data);
      // Fetch reviews for this college
      const reviewRes = await api.get(`/reviews/college/${res.data.data._id}`);
      setReviews(reviewRes.data.data || []);
    } catch (err) {
      console.error('Error fetching college details:', err.message);
      toast.error('College not found');
      navigate('/colleges');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchCollegeDetails();
  }, [identifier]);

  if (loading) {
    return (
      <div className="container-app py-12 space-y-8 min-h-screen">
        <div className="skeleton h-64 w-full" />
        <div className="flex gap-4">
          <div className="skeleton h-12 w-28" />
          <div className="skeleton h-12 w-28" />
        </div>
        <div className="skeleton h-48 w-full" />
      </div>
    );
  }

  if (!college) return null;

  const isBookmarked = savedBookmarks.some(c => c._id === college._id);
  const isCompared = isInCompare(college._id);

  const handleBookmarkToggle = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to bookmark colleges');
      return;
    }
    const res = await toggleBookmark(college._id);
    if (res.success) {
      toast.success(res.isBookmarked ? 'College bookmarked' : 'Bookmark removed');
    } else {
      toast.error(res.error);
    }
  };

  const handleCompareToggle = () => {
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

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewContent.trim()) {
      toast.error('Please fill in review title and description');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post(`/reviews/college/${college._id}`, {
        rating: reviewRating,
        title: reviewTitle.trim(),
        content: reviewContent.trim()
      });
      toast.success('Review submitted successfully');
      setReviewTitle('');
      setReviewContent('');
      // Refresh page data (to update ratings, review counters, review list)
      await fetchCollegeDetails();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      {/* Cover Banner */}
      <div className="relative h-72 md:h-96 w-full bg-slate-200">
        {college.coverImage && (
          <img src={college.coverImage} alt={college.name} className="h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
        
        {/* Banner Details */}
        <div className="absolute bottom-6 left-0 right-0">
          <div className="container-app flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
            <div className="flex items-center gap-4 text-white">
              {college.logo && (
                <div className="h-16 w-16 md:h-20 md:w-20 rounded-2xl bg-white p-2 shadow-lg flex items-center justify-center border border-slate-100 flex-shrink-0">
                  <img src={college.logo} alt="logo" className="max-h-full max-w-full object-contain" />
                </div>
              )}
              <div>
                <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">
                  {college.name}
                </h1>
                <div className="flex flex-wrap items-center gap-3 text-xs md:text-sm font-medium text-slate-200 mt-2">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {college.location.city}, {college.location.state}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Est. {college.establishedYear}
                  </span>
                </div>
              </div>
            </div>

            {/* Banner Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleBookmarkToggle}
                className={`btn flex items-center gap-2 py-2.5 px-5 rounded-xl text-sm font-semibold shadow-sm transition-all ${
                  isBookmarked
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Bookmark className="h-4.5 w-4.5" fill={isBookmarked ? 'currentColor' : 'none'} />
                <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
              </button>
              
              <button
                onClick={handleCompareToggle}
                className={`btn flex items-center gap-2 py-2.5 px-5 rounded-xl text-sm font-semibold shadow-sm transition-all ${
                  isCompared
                    ? 'bg-primary-600 hover:bg-primary-700 text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Scale className="h-4.5 w-4.5" />
                <span>{isCompared ? 'Comparing' : 'Compare'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30 shadow-sm">
        <div className="container-app">
          <nav className="tab-nav">
            {[
              { id: 'overview', name: 'Overview', icon: Award },
              { id: 'courses', name: 'Courses & Fees', icon: GraduationCap },
              { id: 'placements', name: 'Placements', icon: Briefcase },
              { id: 'reviews', name: `Reviews (${reviews.length})`, icon: Star }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`tab-btn flex items-center gap-2 ${
                    activeTab === tab.id ? 'tab-btn-active font-semibold' : ''
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Tab Contents */}
      <div className="container-app mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Left Details */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="card p-6 md:p-8 bg-white border border-slate-100 space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 mb-3">About {college.name}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
                    {college.description}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 border-t border-slate-100 pt-6">
                  <div>
                    <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Established
                    </span>
                    <p className="text-base font-bold text-slate-800">{college.establishedYear}</p>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Courses Offered
                    </span>
                    <p className="text-base font-bold text-slate-800">{college.courses?.length || 0} Programs</p>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Placement Rate
                    </span>
                    <p className="text-base font-bold text-slate-800">Excellent</p>
                  </div>
                </div>
              </div>
            )}

            {/* COURSES TAB */}
            {activeTab === 'courses' && (
              <div className="card p-6 md:p-8 bg-white border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Offered Courses & Fees</h3>
                <div className="overflow-x-auto rounded-xl border border-slate-100">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider">
                      <tr>
                        <th className="p-4">Course Name</th>
                        <th className="p-4">Duration</th>
                        <th className="p-4 text-right">Annual Fees</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {college.courses?.map((course) => (
                        <tr key={course._id} className="hover:bg-slate-50/50">
                          <td className="p-4 font-semibold text-slate-800">{course.name}</td>
                          <td className="p-4 text-slate-500">{course.duration}</td>
                          <td className="p-4 text-right font-bold text-slate-800">
                            ₹{course.annualFees.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* PLACEMENTS TAB */}
            {activeTab === 'placements' && (
              <div className="card p-6 md:p-8 bg-white border border-slate-100 space-y-8">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 mb-4">Placement Statistics</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-primary-50 rounded-xl p-5 border border-primary-100">
                      <span className="text-xs font-semibold text-primary-600 uppercase tracking-wider block mb-1">
                        Average Package Offered
                      </span>
                      <p className="text-2xl font-extrabold text-primary-800">
                        ₹{college.placements?.averagePackage || 0} LPA
                      </p>
                    </div>
                    <div className="bg-emerald-50 rounded-xl p-5 border border-emerald-100">
                      <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider block mb-1">
                        Highest Package Offered
                      </span>
                      <p className="text-2xl font-extrabold text-emerald-800">
                        ₹{college.placements?.highestPackage || 0} LPA
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider">
                    Top Recruiting Companies
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {college.placements?.topRecruiters?.map((recruiter, idx) => (
                      <span
                        key={idx}
                        className="bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl px-4 py-2"
                      >
                        {recruiter}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* REVIEWS TAB */}
            {activeTab === 'reviews' && (
              <div className="space-y-6">
                
                {/* Submit review box */}
                {isAuthenticated ? (
                  <div className="card p-6 bg-white border border-slate-100">
                    <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-1.5">
                      <Plus className="h-5 w-5 text-primary-600" />
                      Write a Review
                    </h3>
                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                      <div className="flex items-center gap-3">
                        <label className="text-sm font-semibold text-slate-600">Your Rating:</label>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((val) => (
                            <button
                              type="button"
                              key={val}
                              onClick={() => setReviewRating(val)}
                              className="focus:outline-none transition-transform active:scale-90"
                            >
                              <Star
                                className={`h-6 w-6 ${
                                  reviewRating >= val
                                    ? 'fill-amber-500 stroke-amber-500'
                                    : 'text-slate-300'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <label className="label">Review Title</label>
                        <input
                          type="text"
                          required
                          value={reviewTitle}
                          onChange={(e) => setReviewTitle(e.target.value)}
                          placeholder="Summarize your experience (e.g. Excellent college life)"
                          className="input"
                        />
                      </div>

                      <div>
                        <label className="label">Review Description</label>
                        <textarea
                          rows="4"
                          required
                          value={reviewContent}
                          onChange={(e) => setReviewContent(e.target.value)}
                          placeholder="Tell prospective students about placements, faculty, and amenities..."
                          className="input"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="btn btn-primary rounded-xl px-5 py-2.5 flex items-center gap-2"
                      >
                        {submittingReview ? (
                          <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        ) : (
                          <>
                            <span>Submit Review</span>
                            <Send className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="card p-5 text-center bg-slate-50 border border-slate-200">
                    <p className="text-sm text-slate-600">
                      Want to review this college?{' '}
                      <button
                        onClick={() => navigate('/login')}
                        className="font-bold text-primary-600 hover:underline"
                      >
                        Log in
                      </button>{' '}
                      to submit your rating.
                    </p>
                  </div>
                )}

                {/* Review listings */}
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-slate-800">
                    Student Reviews ({reviews.length})
                  </h3>
                  {reviews.length === 0 ? (
                    <div className="card p-8 text-center text-slate-400 text-sm">
                      No reviews submitted yet for this college. Be the first to add one!
                    </div>
                  ) : (
                    reviews.map((review) => (
                      <div
                        key={review._id}
                        className="card p-6 bg-white border border-slate-100 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                              {review.user?.name ? review.user.name[0].toUpperCase() : 'U'}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800">{review.user?.name || 'Anonymous Student'}</p>
                              <p className="text-[10px] text-slate-400 font-semibold">
                                {new Date(review.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-0.5 text-amber-500 font-semibold text-xs bg-amber-50 px-2.5 py-1 rounded-lg">
                            <Star className="h-3.5 w-3.5 fill-amber-500 stroke-amber-500" />
                            <span>{review.rating.toFixed(1)}</span>
                          </div>
                        </div>

                        <h4 className="text-sm font-bold text-slate-800">{review.title}</h4>
                        <p className="text-slate-600 text-xs md:text-sm leading-relaxed whitespace-pre-wrap">
                          {review.content}
                        </p>
                      </div>
                    ))
                  )}
                </div>

              </div>
            )}

          </div>

          {/* Right Sidebar Highlights Panel */}
          <aside className="space-y-6">
            <div className="card p-6 bg-white border border-slate-100 space-y-4">
              <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider">
                Rating Breakdown
              </h3>
              
              <div className="flex items-center gap-4">
                <div className="text-center bg-slate-50 border border-slate-100 rounded-xl p-4 flex-1">
                  <span className="text-3xl font-extrabold text-slate-800">
                    {college.rating > 0 ? college.rating.toFixed(1) : '0.0'}
                  </span>
                  <div className="flex items-center justify-center gap-0.5 text-amber-400 my-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          Math.round(college.rating || 0) >= s
                            ? 'fill-amber-400 stroke-amber-400'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    ({college.reviewsCount || 0} Ratings)
                  </span>
                </div>
              </div>
            </div>

            <div className="card p-6 bg-white border border-slate-100 space-y-4">
              <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider">
                Admission Info
              </h3>
              <ul className="space-y-3 text-xs md:text-sm text-slate-600">
                <li className="flex justify-between">
                  <span className="text-slate-400 font-medium">Entrance Exams:</span>
                  <span className="font-semibold text-slate-800">JEE, CAT, NEET</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-slate-400 font-medium">Mode:</span>
                  <span className="font-semibold text-slate-800">Online & Offline</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-slate-400 font-medium">Affiliation:</span>
                  <span className="font-semibold text-slate-800">Govt recognized</span>
                </li>
              </ul>
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}
