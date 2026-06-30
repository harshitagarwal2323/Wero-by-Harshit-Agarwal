import React, { useState } from 'react';
import { CivicIssue, CivicCategory, UserLocation } from '../types';
import { ThumbsUp, MapPin, Calendar, ArrowUpRight, Search, SlidersHorizontal, CheckCircle2, Navigation, Loader2 } from 'lucide-react';

interface RecentIssuesListProps {
  issues: CivicIssue[];
  selectedIssue: CivicIssue | null;
  onSelectIssue: (issue: CivicIssue | null) => void;
  onConfirmIssue: (issueId: string) => void;
  onReportClick: () => void;
  userLocation: UserLocation | null;
  onRequestLocation: () => void;
  gpsLoading: boolean;
}

export default function RecentIssuesList({
  issues,
  selectedIssue,
  onSelectIssue,
  onConfirmIssue,
  onReportClick,
  userLocation,
  onRequestLocation,
  gpsLoading
}: RecentIssuesListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<CivicCategory | 'All'>('All');

  if (!userLocation) {
    return (
      <div className="w-full bg-white border border-gray-200 rounded-2xl p-6 shadow-xs text-left">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2.5 rounded-xl bg-brand-primary/10 text-brand-primary">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-gray-900">Nearby Concerns & Issues</h3>
            <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
              Wero shows active complaints in your immediate vicinity. Allow location permissions to explore reports around you.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400 block mb-2">
              Enable Automatic GPS
            </span>
            <button
              type="button"
              onClick={onRequestLocation}
              disabled={gpsLoading}
              className="w-full flex items-center justify-center space-x-2 py-2.5 bg-brand-primary hover:bg-[#202e35] text-white font-sans font-bold rounded-xl shadow-xs transition-all cursor-pointer text-xs"
            >
              {gpsLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Accessing GPS...</span>
                </>
              ) : (
                <>
                  <Navigation className="h-4 w-4 rotate-45" />
                  <span>Allow GPS Location Access</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Filter issues based on searches & active category
  const filteredIssues = issues.filter((issue) => {
    const matchesSearch = 
      issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = activeCategory === 'All' || issue.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const getStatusBadgeStyles = (status: CivicIssue['status']) => {
    switch (status) {
      case 'reported':
        return 'bg-status-reported/10 text-status-reported border-status-reported/20';
      case 'forwarded':
        return 'bg-status-forwarded/10 text-status-forwarded border-status-forwarded/20';
      case 'in-progress':
        return 'bg-[#ebdcb9] text-[#7c4e2a] border-[#d4be8f]';
      case 'resolved':
        return 'bg-status-resolved/10 text-status-resolved border-status-resolved/20';
      case 'reopened':
        return 'bg-status-reopened/10 text-status-reopened border-status-reopened/20';
    }
  };

  const getStatusLabel = (status: CivicIssue['status']) => {
    switch (status) {
      case 'reported': return 'Reported';
      case 'forwarded': return 'Forwarded';
      case 'in-progress': return 'In Progress';
      case 'resolved': return 'Resolved';
      case 'reopened': return 'Reopened';
    }
  };

  const getCategoryShortCode = (category: string) => {
    switch (category) {
      case 'Streetlight': return 'LGT-ST';
      case 'Pothole/Road': return 'ROD-PH';
      case 'Water': return 'WTR-LK';
      case 'Garbage/Sanitation': return 'SNT-GB';
      case 'Electricity': return 'ELC-HV';
      default: return 'CIV-OTH';
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-brand-card-border shadow-md overflow-hidden">
      {/* Header with Search and Stats */}
      <div className="p-4 border-b border-brand-card-border/60 bg-[#fbf9f4]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-base font-bold text-brand-dark-slate flex items-center space-x-1.5">
            <span>Recent Community Issues</span>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-brand-primary/10 text-brand-primary rounded-full font-bold uppercase tracking-wider">
              {issues.length} Near You
            </span>
          </h3>
          <button
            onClick={onReportClick}
            className="text-xs font-sans font-bold text-brand-primary hover:underline flex items-center space-x-0.5 cursor-pointer"
          >
            <span>Report New</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by street name, landmark, issue ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-brand-card-border/60 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
          />
        </div>

        {/* Category quick selectors */}
        <div className="flex items-center space-x-1 mt-3 overflow-x-auto pb-1 scrollbar-none">
          <SlidersHorizontal className="h-3.5 w-3.5 text-gray-400 flex-shrink-0 mr-1" />
          {(['All', 'Pothole/Road', 'Water', 'Streetlight', 'Garbage/Sanitation', 'Electricity'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-sans font-bold transition-all flex-shrink-0 cursor-pointer ${
                activeCategory === cat
                  ? 'bg-brand-primary text-white shadow-xs'
                  : 'bg-white text-gray-600 hover:bg-[#fbf9f4] border border-brand-card-border/60'
              }`}
            >
              {cat === 'Garbage/Sanitation' ? 'Garbage' : cat === 'Pothole/Road' ? 'Road' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Issues list body */}
      <div className="flex-1 overflow-y-auto divide-y divide-brand-card-border/40 max-h-[500px] lg:max-h-[calc(100vh-320px)] bg-white">
        {filteredIssues.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p className="font-bold text-sm">No recent logs found matching your filters.</p>
            <p className="text-xs mt-1 text-gray-400">Try adjusting your keyword search or category filters.</p>
          </div>
        ) : (
          filteredIssues.map((issue) => {
            const isSelected = selectedIssue?.id === issue.id;
            return (
              <div
                key={issue.id}
                onClick={() => onSelectIssue(issue)}
                className={`p-4.5 transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-brand-primary/5 border-l-4 border-brand-primary'
                    : 'hover:bg-[#fbf9f4]/40 border-l-4 border-transparent'
                }`}
              >
                {/* Heading / Badge row - mimicking mockup exactly */}
                <div className="flex items-start justify-between space-x-2">
                  <div className="flex flex-col">
                    <div className="flex items-center space-x-1.5 mb-1">
                      {/* ShortCode block mimicking Mockup */}
                      <span className="text-[9px] font-mono font-bold bg-[#ebdcb9] text-[#714d40] px-1.5 py-0.5 rounded border border-[#d2c3a0]">
                        {getCategoryShortCode(issue.category)}
                      </span>
                      <span className="text-[9px] font-mono font-bold text-gray-400">
                        {issue.id.slice(-4)}
                      </span>
                    </div>
                    <h4 className="font-sans font-bold text-brand-dark-slate text-sm leading-snug">
                      {issue.title}
                    </h4>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-bold tracking-tight uppercase border flex-shrink-0 ${getStatusBadgeStyles(
                      issue.status
                    )}`}
                  >
                    {getStatusLabel(issue.status)}
                  </span>
                </div>

                {/* Body Details */}
                <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                  {issue.description}
                </p>

                {/* Location & Time */}
                <div className="flex items-center space-x-3 text-[10px] font-mono text-gray-500 mt-3.5 min-w-0 w-full">
                  <div className="flex items-center space-x-1 truncate min-w-0 flex-1">
                    <MapPin className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                    <span className="truncate" title={issue.location}>{issue.location}</span>
                  </div>
                  <div className="flex items-center space-x-1 flex-shrink-0">
                    <Calendar className="h-3.5 w-3.5 text-gray-400" />
                    <span>{issue.reportedAt}</span>
                  </div>
                </div>

                {/* Upvote & Action line */}
                <div className="flex items-center justify-between border-t border-brand-card-border/30 pt-3 mt-3.5">
                  <span className="text-[11px] text-gray-500 font-sans font-medium">
                    Confirmed by <span className="font-mono font-bold text-brand-primary">{issue.confirmedCount}</span> residents
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onConfirmIssue(issue.id);
                    }}
                    disabled={issue.userConfirmed}
                    className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-sans font-bold transition-all cursor-pointer ${
                      issue.userConfirmed
                        ? 'bg-[#e3f4ec] text-status-resolved border border-status-resolved/20'
                        : 'bg-gray-100 text-gray-700 hover:bg-brand-primary/10 hover:text-brand-primary'
                    }`}
                  >
                    {issue.userConfirmed ? (
                      <>
                        <CheckCircle2 className="h-3 w-3 text-status-resolved" />
                        <span>Confirmed</span>
                      </>
                    ) : (
                      <>
                        <ThumbsUp className="h-3 w-3" />
                        <span>Confirm issue</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Info of list */}
      <div className="p-3.5 bg-[#fbf9f4] border-t border-brand-card-border/60 text-center">
        <p className="text-xs text-gray-600 font-sans font-medium">
          Don't see your issue?{' '}
          <button onClick={onReportClick} className="text-brand-primary font-bold hover:underline cursor-pointer">
            File an official report now
          </button>
        </p>
      </div>
    </div>
  );
}
