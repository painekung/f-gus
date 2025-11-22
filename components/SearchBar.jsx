'use client';
import React, { useState } from 'react';
import { Search, MapPin, Calendar, Clock, User, Flag } from 'lucide-react';

const SearchBar = () => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filters = [
    { id: 'all', label: 'All', icon: Search },
    { id: 'location', label: 'Pick-up Location', icon: MapPin },
    { id: 'pickup-time', label: 'Pick-up Time', icon: Calendar },
    { id: 'dropoff-time', label: 'Drop-off Time', icon: Clock },
    { id: 'age', label: "Driver's Age", icon: User },
    { id: 'country', label: 'License Country', icon: Flag },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl">
      {/* Search Input */}
      <div className="relative mb-6">
        <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 px-6 py-4 shadow-xl">
          <Search className="text-white/60" size={24} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for location, time, or filters..."
            className="flex-1 bg-transparent text-white text-lg placeholder-white/40 outline-none"
          />
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold transition-all shadow-lg hover:shadow-blue-500/50">
            Search
          </button>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-3">
        {filters.map((filter) => {
          const Icon = filter.icon;
          const isActive = activeFilter === filter.id;
          
          return (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all shadow-lg ${
                isActive
                  ? 'bg-white text-blue-600 shadow-xl scale-105'
                  : 'bg-white/10 text-white hover:bg-white/20 border border-white/20 backdrop-blur-sm'
              }`}
            >
              <Icon size={18} />
              <span>{filter.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Filter Info */}
      {activeFilter !== 'all' && (
        <div className="mt-6 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4">
          <p className="text-white/60 text-sm">
            Filtering by: <span className="text-white font-semibold">{filters.find(f => f.id === activeFilter)?.label}</span>
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchBar;