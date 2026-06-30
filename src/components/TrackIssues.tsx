import React, { useState, useEffect } from 'react';
import { CivicIssue } from '../types';
import { getAuthorityEmail } from '../data';
import { 
  Search, 
  MapPin, 
  Building, 
  Calendar, 
  ArrowRight, 
  ClipboardList, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  ShieldAlert,
  Inbox,
  ArrowUpRight
} from 'lucide-react';

interface TrackIssuesProps {
  issues: CivicIssue[];
  initialSearchId?: string;
}

export default function TrackIssues({ issues, initialSearchId = '' }: TrackIssuesProps) {
  const [searchId, setSearchId] = useState(initialSearchId);
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);
  const [searchAttempted, setSearchAttempted] = useState(false);
  const [searchError, setSearchError] = useState(false);

  // Sync with initialSearchId prop if it changes
  useEffect(() => {
    if (initialSearchId) {
      setSearchId(initialSearchId);
      const found = issues.find(
        (i) => i.id.toLowerCase() === initialSearchId.trim().toLowerCase()
      );
      if (found) {
        setSelectedIssue(found);
        setSearchError(false);
      } else {
        setSelectedIssue(null);
        setSearchError(true);
      }
      setSearchAttempted(true);
    } else {
      setSelectedIssue(null);
      setSearchAttempted(false);
      setSearchError(false);
    }
  }, [initialSearchId, issues]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSearch = searchId.trim().toLowerCase();
    
    if (!cleanSearch) {
      setSelectedIssue(null);
      setSearchAttempted(false);
      setSearchError(false);
      return;
    }

    const found = issues.find(
      (issue) => 
        issue.id.toLowerCase() === cleanSearch ||
        issue.id.toLowerCase().includes(cleanSearch)
    );

    if (found) {
      setSelectedIssue(found);
      setSearchError(false);
    } else {
      setSelectedIssue(null);
      setSearchError(true);
    }
    setSearchAttempted(true);
  };

  const getStatusStepIndex = (status: CivicIssue['status']) => {
    switch (status) {
      case 'reported': return 0;
      case 'forwarded': return 1;
      case 'in-progress': return 2;
      case 'resolved': return 3;
      case 'reopened': return 2; // Treat reopened as back in progress
    }
  };

  const steps = [
    { label: 'Reported', desc: 'Lodged by citizen' },
    { label: 'Forwarded', desc: 'Routed by Wero AI' },
    { label: 'In Progress', desc: 'Assigned to crew' },
    { label: 'Resolved', desc: 'Resolved & verified' }
  ];

  const getStatusColorClass = (status: CivicIssue['status']) => {
    switch (status) {
      case 'reported': return 'text-slate-600 bg-slate-50 border-slate-200';
      case 'forwarded': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'in-progress': return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'resolved': return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'reopened': return 'text-red-700 bg-red-50 border-red-200';
    }
  };

  const getDepartmentTimeline = (issue: CivicIssue) => {
    if (issue.updates && issue.updates.length > 0) {
      const sortedUpdates = [...issue.updates].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      
      const dynamicTimeline: Array<{
        time: string;
        title: string;
        desc: string;
        proofPhotoUrl?: string;
        delayReason?: string;
      }> = sortedUpdates.map(up => ({
        time: new Date(up.updatedAt).toLocaleString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          year: 'numeric',
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        title: `Status Updated to ${up.status.toUpperCase()}`,
        desc: up.description,
        proofPhotoUrl: up.proofPhotoUrl,
        delayReason: up.delayReason
      }));

      // Append registration event
      dynamicTimeline.push({
        time: issue.reportedAt || 'Just now',
        title: 'Complaint Registered',
        desc: 'Logged on Wero platform and queued for automated routing.'
      });

      return dynamicTimeline;
    }

    switch (issue.status) {
      case 'reported':
        return [
          { time: 'Just now', title: 'Complaint Registered', desc: 'Logged on Wero platform and queued for automated router.' }
        ];
      case 'forwarded':
        return [
          { time: '2 hours ago', title: 'Dispatched to Department', desc: `Wero AI classified category and forwarded complaint packet to ${issue.assignedAuthority || 'Local Authority'}.` },
          { time: '3 hours ago', title: 'Complaint Registered', desc: 'Logged on Wero platform.' }
        ];
      case 'in-progress':
        return [
          { time: 'Yesterday', title: 'Work Crew Scheduled', desc: 'Engineering department scheduled an inspection and patch team to repair the spot.' },
          { time: 'Yesterday', title: 'Grievance Acknowledged', desc: `Assigned department superintendent reviewed and approved dispatch.` },
          { time: '2 days ago', title: 'Complaint Registered', desc: 'Logged on Wero platform.' }
        ];
      case 'resolved':
        return [
          { time: '1 day ago', title: 'Resolution Confirmed', desc: 'Department submitted close-out photo. Marked as completed.' },
          { time: '2 days ago', title: 'Crew Dispatched', desc: 'Sanitation team finished clearing overflow block.' },
          { time: '3 days ago', title: 'Complaint Registered', desc: 'Logged on Wero platform.' }
        ];
      case 'reopened':
        return [
          { time: '10 hours ago', title: 'Grievance Reopened', desc: 'Citizen flagged that the problem has recurred or was not fully addressed. Escalated to senior engineer.' },
          { time: '2 days ago', title: 'Marked Resolved', desc: 'Transformer checkup was done. Flagged completed by subcontractor.' },
          { time: '5 days ago', title: 'Complaint Registered', desc: 'Logged on Wero platform.' }
        ];
    }
  };

  return (
    <div id="track-issues-root" className="max-w-4xl mx-auto space-y-8 animate-fade-in text-left pb-12">
      {/* Search Header */}
      <div id="track-search-header" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="space-y-1">
          <h2 id="track-title" className="font-serif text-2xl font-extrabold text-brand-dark-slate tracking-tight">Track Civic Grievances</h2>
          <p id="track-subtitle" className="text-xs text-gray-500">Check real-time department routing, live AI dispatch status, and official progress updates.</p>
        </div>
        
        <form id="track-search-form" onSubmit={handleSearch} className="flex flex-col sm:flex-row items-stretch gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
            <input
              id="complaint-id-input"
              type="text"
              placeholder="Enter your Complaint Tracking ID (e.g. CMP-JAI-...)"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all font-mono"
            />
          </div>
          <button
            id="track-submit-button"
            type="submit"
            className="px-6 py-3 bg-brand-primary hover:bg-brand-primary-light active:scale-[0.98] text-white rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap"
          >
            Track Status
          </button>
        </form>

        {searchError && (
          <div id="search-error-banner" className="flex items-center space-x-2.5 p-3.5 bg-red-50 border border-red-100 rounded-xl text-xs text-red-700 font-sans">
            <AlertCircle className="h-4.5 w-4.5 text-red-600 shrink-0" />
            <span>No registered complaint found matching <strong>"{searchId}"</strong>. Please verify the code on your receipt or WhatsApp message.</span>
          </div>
        )}
      </div>

      {/* TRACKING RESULTS CONTENT */}
      <div id="track-results-content" className="space-y-6">
        {selectedIssue ? (
          <div id="selected-issue-card" className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-8">
            
            {/* Header / Identity info */}
            <div id="issue-tracking-header" className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-5 gap-3">
              <div className="space-y-1">
                <span id="issue-cat-badge" className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider text-brand-primary font-bold bg-brand-primary/5 uppercase">
                  {selectedIssue.category}
                </span>
                <h3 id="issue-tracking-title" className="font-serif text-xl font-bold text-slate-900 mt-1">{selectedIssue.title}</h3>
                <p id="issue-tracking-id" className="text-xs font-mono font-semibold text-gray-400">
                  ID Code: <span className="text-slate-800">{selectedIssue.id}</span>
                </p>
              </div>
              <div id="issue-status-pill" className={`self-start px-3 py-1 rounded-full border text-xs font-mono font-bold uppercase tracking-wider ${getStatusColorClass(selectedIssue.status)}`}>
                {selectedIssue.status.replace('-', ' ')}
              </div>
            </div>

            {/* RESOLUTION STEPPER */}
            <div id="resolution-stepper-container" className="space-y-4">
              <h4 id="stepper-title" className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400">
                Resolution Stepper
              </h4>
              <div id="stepper-wrapper" className="relative py-4">
                {/* Stepper bar desktop line */}
                <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-slate-100 -translate-y-1/2 hidden sm:block" />
                
                {/* Stepper bar fill */}
                <div 
                  className="absolute top-1/2 left-4 h-0.5 bg-emerald-500 -translate-y-1/2 transition-all duration-500 hidden sm:block"
                  style={{ 
                    width: `${(getStatusStepIndex(selectedIssue.status) / (steps.length - 1)) * 95}%` 
                  }}
                />

                <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 sm:gap-2">
                  {steps.map((step, idx) => {
                    const currentIndex = getStatusStepIndex(selectedIssue.status);
                    const isCompleted = idx <= currentIndex;
                    const isActive = idx === currentIndex;

                    return (
                      <div key={idx} className="flex sm:flex-col items-center sm:text-center space-x-4 sm:space-x-0 sm:space-y-2 z-10 w-full sm:w-auto">
                        {/* Circle indicator */}
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                          isCompleted 
                            ? 'bg-emerald-500 border-emerald-500 text-white shadow-xs' 
                            : 'bg-white border-slate-200 text-slate-300'
                        } ${isActive ? 'ring-4 ring-emerald-500/15 scale-110 font-black' : ''}`}>
                          {isCompleted && idx < currentIndex ? (
                            <span className="text-xs font-bold">✓</span>
                          ) : (
                            <span className="text-xs font-mono font-bold">{idx + 1}</span>
                          )}
                        </div>
                        
                        <div className="text-left sm:text-center">
                          <p className={`text-xs font-sans font-bold leading-none ${isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>
                            {step.label}
                          </p>
                          <p className="text-[10px] text-gray-400 font-mono mt-1 leading-none">{step.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* DETAILS AND DISPATCH LOGS */}
            <div id="details-grid" className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-100 pt-8">
              
              {/* LOG PARTICULARS (LEFT COLUMN) */}
              <div id="log-particulars" className="space-y-4">
                <h4 id="particulars-title" className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400">Log Particulars</h4>
                <div className="space-y-3 text-xs bg-slate-50 border border-slate-150 rounded-xl p-4">
                  <div className="flex justify-between border-b border-slate-200/50 pb-2">
                    <span className="text-slate-500 font-medium">Spot Location:</span>
                    <span className="font-semibold text-slate-800 text-right max-w-[180px] truncate">{selectedIssue.location}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200/50 pb-2">
                    <span className="text-slate-500 font-medium">Assigned Office:</span>
                    <div className="text-right">
                      <span className="font-semibold text-slate-800 block">{selectedIssue.assignedAuthority || 'Queued'}</span>
                      {selectedIssue.assignedAuthority && (
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{getAuthorityEmail(selectedIssue.assignedAuthority, selectedIssue.city)}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-between border-b border-slate-200/50 pb-2">
                    <span className="text-slate-500 font-medium">District:</span>
                    <span className="font-semibold text-slate-800">{selectedIssue.city}, {selectedIssue.state}</span>
                  </div>
                  <div className="flex justify-between pb-1">
                    <span className="text-slate-500 font-medium">Citizen Support:</span>
                    <span className="font-semibold text-slate-800">{selectedIssue.confirmedCount} upvotes</span>
                  </div>
                </div>

                <div className="p-4 bg-[#f8fafc] border border-slate-200/60 rounded-xl text-xs text-slate-700 space-y-1.5 leading-relaxed">
                  <span className="font-bold text-slate-800 block text-[10px] font-mono tracking-wider uppercase">Citizen Statement:</span>
                  <p className="italic">"{selectedIssue.description}"</p>
                </div>
              </div>

              {/* DISPATCH LOGS TIMELINE (RIGHT COLUMN) */}
              <div id="dispatch-logs-timeline" className="space-y-4">
                <h4 id="timeline-title" className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400">Official Dispatch Logs</h4>
                
                <div id="timeline-list" className="relative border-l border-slate-200 pl-4 space-y-5">
                  {getDepartmentTimeline(selectedIssue).map((event, idx) => (
                    <div key={idx} className="relative text-left">
                      {/* Dot indicator */}
                      <span className="absolute -left-[20.5px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-brand-primary" />
                      
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-mono text-slate-400 font-bold block">
                          {event.time}
                        </span>
                        <h5 className="text-xs font-sans font-bold text-slate-800">
                          {event.title}
                        </h5>
                        <p className="text-xs text-slate-500 leading-normal">
                          {event.desc}
                        </p>

                        {event.delayReason && (
                          <div className="mt-2 p-2.5 bg-amber-50/50 border border-amber-100 rounded-lg text-[10px] text-amber-800 font-sans leading-relaxed">
                            <span className="font-bold uppercase text-[9px] font-mono tracking-wider text-amber-900 block mb-0.5">Reason for Delay:</span> 
                            {event.delayReason}
                          </div>
                        )}

                        {event.proofPhotoUrl && (
                          <div className="mt-2.5 space-y-1">
                            <span className="text-[9px] font-mono font-bold text-gray-400 block uppercase">Resolution Proof Photo:</span>
                            <img 
                              src={event.proofPhotoUrl} 
                              alt="Resolution Proof" 
                              className="max-w-full max-h-[160px] object-cover rounded-xl border border-slate-200 shadow-3xs"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div id="track-empty-state" className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 shadow-sm max-w-xl mx-auto space-y-5">
            <div className="h-12 w-12 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center mx-auto border border-slate-150">
              <Inbox className="h-5 w-5" />
            </div>
            <div className="space-y-2">
              <h3 className="font-serif text-lg font-bold text-slate-800">No active tracking query</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Enter your 12-character Complaint Tracking ID (received after submission or sent via WhatsApp) in the input above to access active municipal work schedules, live AI categorizations, and official close-out proofs.
              </p>
            </div>
            <div className="pt-2">
              <div className="inline-flex items-center space-x-1 px-3 py-1 bg-slate-50 rounded-full border border-slate-150 text-[10px] font-mono text-slate-500">
                <span>Example code:</span>
                <span className="font-bold text-brand-primary select-all">CMP-JAI-103</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
