import React from 'react';
import { DashboardFilters, Candidate } from '../types';
import { Search, Calendar, Briefcase, User, MapPin, DollarSign, RotateCcw } from 'lucide-react';

interface FilterBarProps {
  filters: DashboardFilters;
  onChange: (filters: DashboardFilters) => void;
  onSearchChange: (search: string) => void;
  searchValue: string;
  candidates: Candidate[];
  onReset: () => void;
  isRecruiterMode?: boolean;
  activeRecruiterName?: string;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onChange,
  onSearchChange,
  searchValue,
  candidates,
  onReset,
  isRecruiterMode = false,
  activeRecruiterName = '',
}) => {
  // Extract unique values dynamically for the dropdown filters
  const techProfiles = Array.from(new Set(candidates.map((c) => c.techProfile).filter(Boolean)));
  const locations = Array.from(new Set(candidates.map((c) => c.currentLocation).filter(Boolean)));
  const recruiters = Array.from(new Set(candidates.map((c) => c.recruiterName).filter(Boolean)));
  const companies = Array.from(
    new Set(candidates.map((c) => c.companyName).filter(Boolean))
  ) as string[];

  const handleFilterChange = (key: keyof DashboardFilters, value: any) => {
    onChange({
      ...filters,
      [key]: value,
    });
  };

  const maxExpInDb = Math.max(...candidates.map((c) => c.experienceYrs), 10);

  return (
    <div id="filter-bar-container" className="bg-white rounded-xl shadow-xs border border-slate-100 p-5 mb-6">
      <div className="flex flex-col gap-4">
        {/* Search and Quick Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96" id="search-input-wrapper">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="global-search-input"
              type="text"
              placeholder={isRecruiterMode ? "Search by candidate name or email..." : "Search by candidate name, email, or company..."}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="flex flex-wrap gap-2 w-full md:w-auto justify-end">
            <button
              id="reset-filters-btn"
              onClick={onReset}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset All
            </button>
          </div>
        </div>

        {/* Detailed Grid Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4" id="detailed-filters-grid">
          {/* Tech Profile / Role */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-tech-profile" className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Briefcase className="h-3 w-3" /> Tech Profile
            </label>
            <select
              id="filter-tech-profile"
              value={filters.techProfile}
              onChange={(e) => handleFilterChange('techProfile', e.target.value)}
              className="w-full text-xs py-2 px-3 border border-slate-200 rounded-lg bg-slate-50/50 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
            >
              <option value="">All Roles</option>
              {techProfiles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          {/* Location */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-location" className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <MapPin className="h-3 w-3" /> Location
            </label>
            <select
              id="filter-location"
              value={filters.location}
              onChange={(e) => handleFilterChange('location', e.target.value)}
              className="w-full text-xs py-2 px-3 border border-slate-200 rounded-lg bg-slate-50/50 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
            >
              <option value="">All Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Recruiter Name */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-recruiter" className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <User className="h-3 w-3" /> Recruiter
            </label>
            <select
              id="filter-recruiter"
              value={isRecruiterMode ? activeRecruiterName : filters.recruiterName}
              onChange={(e) => handleFilterChange('recruiterName', e.target.value)}
              disabled={isRecruiterMode}
              className={`w-full text-xs py-2 px-3 border rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 ${
                isRecruiterMode 
                  ? 'bg-slate-100 border-slate-200 text-slate-500 font-semibold cursor-not-allowed shadow-2xs' 
                  : 'border-slate-200 bg-slate-50/50'
              }`}
            >
              {isRecruiterMode ? (
                <option value={activeRecruiterName}>{activeRecruiterName}</option>
              ) : (
                <>
                  <option value="">All Recruiters</option>
                  {recruiters.map((rec) => (
                    <option key={rec} value={rec}>
                      {rec}
                    </option>
                  ))}
                </>
              )}
            </select>
          </div>

          {/* Client / Company */}
          {!isRecruiterMode && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="filter-company" className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Briefcase className="h-3 w-3" /> Submitted Company
              </label>
              <select
                id="filter-company"
                value={filters.companyName}
                onChange={(e) => handleFilterChange('companyName', e.target.value)}
                className="w-full text-xs py-2 px-3 border border-slate-200 rounded-lg bg-slate-50/50 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
              >
                <option value="">All Companies</option>
                {companies.map((comp) => (
                  <option key={comp} value={comp}>
                    {comp}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Experience Range */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center justify-between">
              <span>Experience: {filters.experienceMin} - {filters.experienceMax}+ Yrs</span>
            </label>
            <div className="flex items-center gap-2 mt-1">
              <input
                id="filter-exp-min"
                type="number"
                min="0"
                max={filters.experienceMax}
                value={filters.experienceMin}
                onChange={(e) => handleFilterChange('experienceMin', Number(e.target.value))}
                placeholder="Min"
                className="w-1/2 text-xs p-1.5 border border-slate-200 rounded bg-slate-50/50 focus:outline-hidden focus:border-indigo-500 text-center"
              />
              <span className="text-slate-400 text-xs">to</span>
              <input
                id="filter-exp-max"
                type="number"
                min={filters.experienceMin}
                max="30"
                value={filters.experienceMax}
                onChange={(e) => handleFilterChange('experienceMax', Number(e.target.value))}
                placeholder="Max"
                className="w-1/2 text-xs p-1.5 border border-slate-200 rounded bg-slate-50/50 focus:outline-hidden focus:border-indigo-500 text-center"
              />
            </div>
          </div>
        </div>

        {/* Date Filters Row */}
        <div className="flex flex-wrap gap-4 items-center border-t border-slate-50 pt-3 text-xs" id="date-range-filters-row">
          <span className="font-semibold text-slate-500 flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            Resume Received Date:
          </span>
          <div className="flex items-center gap-2">
            <input
              id="filter-date-start"
              type="date"
              value={filters.dateStart}
              onChange={(e) => handleFilterChange('dateStart', e.target.value)}
              className="p-1 border border-slate-200 rounded bg-slate-50/50 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/10"
            />
            <span className="text-slate-400">to</span>
            <input
              id="filter-date-end"
              type="date"
              value={filters.dateEnd}
              onChange={(e) => handleFilterChange('dateEnd', e.target.value)}
              className="p-1 border border-slate-200 rounded bg-slate-50/50 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/10"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
