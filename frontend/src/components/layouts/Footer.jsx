import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Globe, Mail, MessageCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="container-app py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="space-y-4 col-span-1 md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-800">
                EdPath
              </span>
            </div>
            <p className="text-sm text-slate-500 max-w-sm">
              Discover, compare, and apply to the top colleges and universities across the nation. Empowering student futures through unbiased reviews and transparent search capabilities.
            </p>
            <div className="flex items-center gap-3">
              <a href="#" className="text-slate-400 hover:text-slate-600 transition-colors">
                <MessageCircle className="h-5 w-5" />
              </a>
              <a href="#" className="text-slate-400 hover:text-slate-600 transition-colors">
                <Globe className="h-5 w-5" />
              </a>
              <a href="#" className="text-slate-400 hover:text-slate-600 transition-colors">
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-4">Navigation</h3>
            <ul className="space-y-2.5">
              <li>
                <Link to="/colleges" className="text-sm text-slate-500 hover:text-primary-600 transition-colors">
                  All Colleges
                </Link>
              </li>
              <li>
                <Link to="/compare" className="text-sm text-slate-500 hover:text-primary-600 transition-colors">
                  Compare Tool
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-sm text-slate-500 hover:text-primary-600 transition-colors">
                  Bookmarks
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-4">Support</h3>
            <ul className="space-y-2.5 text-sm text-slate-500">
              <li>info@edpath.com</li>
              <li>+91 (800) 123-4567</li>
              <li>New Delhi, India</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} EdPath. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <a href="#" className="hover:underline">Privacy Policy</a>
            <a href="#" className="hover:underline">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
