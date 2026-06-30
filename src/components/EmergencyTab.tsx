import React from 'react';
import { EMERGENCY_CONTACTS } from '../data';
import { PhoneCall, AlertCircle, ShieldAlert, HeartHandshake, ExternalLink } from 'lucide-react';

export default function EmergencyTab() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Title Header */}
      <div className="bg-[#9e3926]/5 border border-[#9e3926]/20 rounded-2xl p-6 shadow-sm">
        <span className="text-[10px] font-mono uppercase tracking-widest text-[#9e3926] font-bold flex items-center space-x-1.5">
          <ShieldAlert className="h-4 w-4 text-[#9e3926]" />
          <span>Emergency & Crisis Dispatch</span>
        </span>
        <h2 className="font-display text-2xl font-bold text-gray-900 mt-1">
          Immediate Civic Helplines
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          If you are reporting a critical life-threatening hazard (downed powerlines, structural collapses, high volume flooding), please call dispatch teams immediately.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Helplines Directory */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="font-display text-base font-bold text-gray-900 flex items-center space-x-2">
            <PhoneCall className="h-4 w-4 text-brand-primary" />
            <span>Active Dispatch Helplines</span>
          </h3>

          <div className="divide-y divide-gray-100">
            {EMERGENCY_CONTACTS.map((contact, idx) => (
              <div key={idx} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div className="text-left">
                  <h4 className="font-sans font-bold text-gray-900 text-sm">{contact.name}</h4>
                  <p className="text-[11px] font-mono text-brand-accent-coral mt-0.5">{contact.type}</p>
                </div>
                <a
                  href={`tel:${contact.phone}`}
                  className="px-3 py-1.5 bg-brand-accent-coral hover:bg-red-600 text-white font-mono text-xs font-bold rounded-lg transition-colors flex items-center space-x-1.5 shadow-sm cursor-pointer"
                >
                  <PhoneCall className="h-3 w-3" />
                  <span>{contact.phone}</span>
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Safety Guidelines */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-4 text-left">
          <h3 className="font-display text-base font-bold text-gray-900 flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 text-brand-accent" />
            <span>Hazard Safety Guidelines</span>
          </h3>

          <div className="space-y-3.5 text-xs text-gray-600 leading-relaxed font-sans">
            <div className="p-3 bg-amber-50/50 border border-amber-100 rounded-lg">
              <strong className="text-amber-800 block mb-0.5 font-sans">High Voltage Lines</strong>
              Do not approach or touch any dangling wires or leaning power poles. Stay at least 30 feet away and report immediately to Electrical Grid Emergency.
            </div>

            <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-lg">
              <strong className="text-blue-800 block mb-0.5 font-sans">Water Main Failures</strong>
              Shut off any main switches in your basement if high pressure water begins flooding residential compounds. Notify Water Supply Emergency immediately.
            </div>

            <div className="p-3 bg-gray-50 border border-gray-100 rounded-lg">
              <strong className="text-gray-800 block mb-0.5 font-sans">Severe Sewage Backups</strong>
              Avoid contact with stagnant black water, which is a major bio-hazard. Block the affected toilet inlets and report to the Sanitation Wing.
            </div>
          </div>
        </div>
      </div>

      {/* National / Regional Grievance Desk banner */}
      <div className="bg-gray-50 rounded-xl border border-gray-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3 text-left">
          <div className="h-10 w-10 rounded-lg bg-gray-100 text-gray-600 flex items-center justify-center flex-shrink-0">
            <HeartHandshake className="h-5 w-5 text-brand-primary" />
          </div>
          <div>
            <h4 className="text-sm font-sans font-bold text-gray-900">National Civic Grievance Portal (1912)</h4>
            <p className="text-xs text-gray-500 mt-0.5">For state-wide escalations directly supervised by the Public Grievances Commission.</p>
          </div>
        </div>
        <a
          href="https://pgportal.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-lg text-xs font-semibold shadow-sm transition-all flex items-center space-x-1.5 whitespace-nowrap cursor-pointer"
        >
          <span>Visit Public Grievance Portal</span>
          <ExternalLink className="h-3.5 w-3.5 text-gray-400" />
        </a>
      </div>
    </div>
  );
}
