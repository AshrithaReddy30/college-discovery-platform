import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Compass, BookOpen, Layers, Milestone, Award, Users, ShieldCheck } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/colleges?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/colleges');
    }
  };

  const handleCategoryClick = (category) => {
    navigate(`/colleges?course=${encodeURIComponent(category)}`);
  };

  const categories = [
    { name: 'Engineering', icon: Compass, query: 'B.Tech', color: 'from-blue-500 to-indigo-600', count: '120+ Colleges' },
    { name: 'Management', icon: Layers, query: 'MBA', color: 'from-amber-500 to-orange-600', count: '80+ Colleges' },
    { name: 'Medical', icon: BookOpen, query: 'MBBS', color: 'from-emerald-500 to-teal-600', count: '45+ Colleges' },
    { name: 'Nursing', icon: Milestone, query: 'Nursing', color: 'from-rose-500 to-pink-600', count: '30+ Colleges' }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Premium Hero Section */}
      <section className="relative overflow-hidden bg-hero-gradient text-white py-24 md:py-32">
        {/* Abstract Background Accents */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white via-indigo-200 to-slate-900" />
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-violet-400/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />

        <div className="container-app relative z-10 flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wider uppercase mb-6 backdrop-blur-md">
            <Award className="h-4 w-4 text-amber-300" />
            Discover Your True Potential
          </span>
          
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight max-w-4xl leading-[1.1] mb-6">
            Find the Perfect College for Your Career Path
          </h1>
          
          <p className="text-lg md:text-xl text-indigo-100 max-w-2xl mb-10 font-normal">
            Search, filter, and compare top-rated academic institutions across India. Unbiased reviews, course fee structures, and recruitment statistics.
          </p>

          {/* Search Box */}
          <form
            onSubmit={handleSearchSubmit}
            className="w-full max-w-2xl bg-white rounded-2xl p-2 shadow-2xl flex flex-col sm:flex-row items-center gap-2 border border-white/10"
          >
            <div className="flex items-center gap-2 px-3 flex-1 w-full">
              <Search className="h-6 w-6 text-slate-400 flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search colleges by name, city, course, or keyword..."
                className="w-full py-3 text-slate-800 placeholder-slate-400 focus:outline-none text-base bg-transparent"
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold tracking-wide shadow-md hover:shadow-lg transition-all"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-16 md:py-24 container-app">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Browse by Streams
          </h2>
          <p className="text-slate-500 mt-2 text-base">
            Explore programs matching your aspirations and academic history.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat, i) => {
            const Icon = cat.icon;
            return (
              <button
                key={i}
                onClick={() => handleCategoryClick(cat.query)}
                className="card card-hover p-6 bg-white flex flex-col items-start text-left border border-slate-100 group cursor-pointer"
              >
                <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${cat.color} text-white flex items-center justify-center mb-5 shadow-md shadow-indigo-100`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 group-hover:text-primary-600 transition-colors mb-1">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-4">
                  {cat.count}
                </p>
                <span className="text-sm font-semibold text-primary-600 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1 mt-auto">
                  Explore Now &rarr;
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Feature Highlights Section */}
      <section className="bg-white border-y border-slate-200 py-16 md:py-24">
        <div className="container-app grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="flex flex-col items-center text-center p-4">
            <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-primary-600 flex items-center justify-center mb-4">
              <Compass className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Unbiased Comparison</h3>
            <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
              Select any colleges and compare fee lists, infrastructure ratings, and placement parameters side-by-side.
            </p>
          </div>
          <div className="flex flex-col items-center text-center p-4">
            <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Student Reviews</h3>
            <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
              Read verified testimonials and comments from actual alumni describing campus life, placements, and hostels.
            </p>
          </div>
          <div className="flex flex-col items-center text-center p-4">
            <div className="h-12 w-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Bookmark & Save</h3>
            <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
              Keep a record of your favorite colleges and comparison boards for easy retrieval in your personal dashboard.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
