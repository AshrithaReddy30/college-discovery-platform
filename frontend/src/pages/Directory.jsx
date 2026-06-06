import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import CollegeCard from '../components/features/CollegeCard';
import { Filter, SlidersHorizontal, ArrowUpDown, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';

export default function Directory() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination State
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1'));
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  // Filters State
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [course, setCourse] = useState(searchParams.get('course') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [state, setState] = useState(searchParams.get('state') || '');
  const [feesMax, setFeesMax] = useState(searchParams.get('feesMax') || '1500000');
  const [rating, setRating] = useState(searchParams.get('rating') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || '');

  // Predefined states for filter dropdowns
  const states = ['Maharashtra', 'Delhi', 'Gujarat', 'Rajasthan', 'Karnataka'];
  const courses = ['B.Tech', 'MBA', 'MBBS', 'Nursing'];

  // Fetch colleges whenever URL searchParams change
  useEffect(() => {
    const fetchColleges = async () => {
      setLoading(true);
      try {
        const queryParams = {};
        
        // Sync state back to URL params and build request payload
        const currentSearch = searchParams.get('search');
        const currentCourse = searchParams.get('course');
        const currentCity = searchParams.get('city');
        const currentState = searchParams.get('state');
        const currentFeesMax = searchParams.get('feesMax');
        const currentRating = searchParams.get('rating');
        const currentSortBy = searchParams.get('sortBy');
        const currentPage = searchParams.get('page') || '1';

        if (currentSearch) queryParams.search = currentSearch;
        if (currentCourse) queryParams.course = currentCourse;
        if (currentCity) queryParams.city = currentCity;
        if (currentState) queryParams.state = currentState;
        if (currentFeesMax) queryParams.feesMax = currentFeesMax;
        if (currentRating) queryParams.rating = currentRating;
        if (currentSortBy) queryParams.sortBy = currentSortBy;
        
        queryParams.page = currentPage;
        queryParams.limit = 6;

        const res = await api.get('/colleges', { params: queryParams });
        setColleges(res.data.data.colleges || []);
        setTotalPages(res.data.data.pages || 1);
        setTotalResults(res.data.data.total || 0);
        setPage(parseInt(currentPage));
      } catch (err) {
        console.error('Error fetching colleges:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchColleges();
  }, [searchParams]);

  // Apply filters by writing to URL SearchParams
  const applyFilters = (newPage = 1) => {
    const params = {};
    if (search) params.search = search;
    if (course) params.course = course;
    if (city) params.city = city;
    if (state) params.state = state;
    if (feesMax) params.feesMax = feesMax;
    if (rating) params.rating = rating;
    if (sortBy) params.sortBy = sortBy;
    params.page = newPage.toString();
    
    setSearchParams(params);
  };

  const handleResetFilters = () => {
    setSearch('');
    setCourse('');
    setCity('');
    setState('');
    setFeesMax('1500000');
    setRating('');
    setSortBy('');
    setSearchParams({ page: '1' });
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      applyFilters(newPage);
    }
  };

  // Trigger filter application when sorting changes
  useEffect(() => {
    applyFilters(1);
  }, [sortBy]);

  return (
    <div className="container-app py-8 min-h-screen">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Left Filter Sidebar */}
        <aside className="w-full md:w-64 flex-shrink-0">
          <div className="card p-6 bg-white border border-slate-100 sticky top-24">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="font-bold text-slate-800 flex items-center gap-2 text-base">
                <Filter className="h-4.5 w-4.5 text-primary-600" />
                Filters
              </h3>
              <button
                onClick={handleResetFilters}
                className="text-xs font-semibold text-primary-600 hover:text-primary-700 hover:underline"
              >
                Reset All
              </button>
            </div>

            <div className="space-y-5">
              {/* Search Bar */}
              <div>
                <label className="label">Search</label>
                <input
                  type="text"
                  placeholder="E.g. IIT, Mumbai"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && applyFilters(1)}
                  className="input"
                />
              </div>

              {/* Course Selector */}
              <div>
                <label className="label">Course Stream</label>
                <select
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="input py-2"
                >
                  <option value="">All Streams</option>
                  {courses.map((c, idx) => (
                    <option key={idx} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* State Selector */}
              <div>
                <label className="label">State</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="input py-2"
                >
                  <option value="">All States</option>
                  {states.map((s, idx) => (
                    <option key={idx} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* City Input */}
              <div>
                <label className="label">City</label>
                <input
                  type="text"
                  placeholder="E.g. Pune"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="input"
                />
              </div>

              {/* Fees Slider */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="label mb-0">Max Fees (Annual)</label>
                  <span className="text-xs font-bold text-primary-600">
                    ₹{(parseInt(feesMax) / 100000).toFixed(1)}L
                  </span>
                </div>
                <input
                  type="range"
                  min="50000"
                  max="1500000"
                  step="50000"
                  value={feesMax}
                  onChange={(e) => setFeesMax(e.target.value)}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                />
              </div>

              {/* Rating Selector */}
              <div>
                <label className="label">Min Rating</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  className="input py-2"
                >
                  <option value="">Any Rating</option>
                  <option value="4">4.0 & above</option>
                  <option value="3.5">3.5 & above</option>
                  <option value="3">3.0 & above</option>
                </select>
              </div>

              {/* Filter Submit Button */}
              <button
                onClick={() => applyFilters(1)}
                className="btn btn-primary w-full py-2.5 rounded-xl shadow-sm font-semibold flex items-center justify-center gap-1.5 mt-2"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Apply Filters
              </button>
            </div>
          </div>
        </aside>

        {/* Right Listings Area */}
        <main className="flex-1">
          {/* Header Actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-800">
                Explore Colleges
              </h1>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Found {totalResults} institutions matching your criteria
              </p>
            </div>

            {/* Sorting Dropdown */}
            <div className="flex items-center gap-2 self-stretch sm:self-auto">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <ArrowUpDown className="h-3.5 w-3.5" />
                Sort By
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input py-2 pr-8 min-w-[160px] text-xs font-semibold text-slate-700 bg-white"
              >
                <option value="">Default (Featured)</option>
                <option value="fees-low">Fees: Low to High</option>
                <option value="rating-high">Rating: High to Low</option>
                <option value="placement-high">Avg Package: High to Low</option>
              </select>
            </div>
          </div>

          {/* College Cards Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="card p-5 h-96 flex flex-col justify-between">
                  <div className="skeleton h-44 w-full" />
                  <div className="skeleton h-6 w-3/4 mt-4" />
                  <div className="skeleton h-4 w-1/2 mt-2" />
                  <div className="flex gap-4 mt-6">
                    <div className="skeleton h-8 flex-1" />
                    <div className="skeleton h-8 flex-1" />
                  </div>
                </div>
              ))}
            </div>
          ) : colleges.length === 0 ? (
            <div className="card p-12 text-center bg-white border border-slate-100 flex flex-col items-center justify-center">
              <div className="h-14 w-14 rounded-full bg-slate-50 flex items-center justify-center mb-4 text-slate-400">
                <Filter className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">No colleges found</h3>
              <p className="text-slate-400 text-sm max-w-sm mb-6 leading-relaxed">
                We couldn't find any results matching your filter preferences. Try resetting filters or adjust sliders.
              </p>
              <button onClick={handleResetFilters} className="btn btn-outline btn-sm">
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {colleges.map((college) => (
                  <CollegeCard key={college._id} college={college} />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 border-t border-slate-200 pt-6">
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
                  >
                    <ChevronLeft className="h-4.5 w-4.5" />
                  </button>

                  <span className="text-sm font-semibold text-slate-600 px-4">
                    Page {page} of {totalPages}
                  </span>

                  <button
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === totalPages}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
                  >
                    <ChevronRight className="h-4.5 w-4.5" />
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
