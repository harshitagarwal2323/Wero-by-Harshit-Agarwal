import React from 'react';
import { Check, ShieldCheck, Mail, ArrowRight, CornerDownRight, FileText } from 'lucide-react';
import { getAuthorityEmail } from '../data';

interface ConfirmationScreenProps {
  complaintNumber: string;
  category: string;
  address: string;
  pincode: string;
  city: string;
  state: string;
  assignedAuthority: string;
  onTrack: () => void;
  onLodgeAnother: () => void;
}

export default function ConfirmationScreen({
  complaintNumber,
  category,
  address,
  pincode,
  city,
  state,
  assignedAuthority,
  onTrack,
  onLodgeAnother
}: ConfirmationScreenProps) {
  return (
    <div className="max-w-2xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Decorative Brand Top Banner */}
      <div className="h-2 w-full bg-brand-primary" />

      <div className="p-8 sm:p-10 text-center">
        {/* Success Icon */}
        <div className="mx-auto h-16 w-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center mb-6">
          <Check className="h-8 w-8 stroke-[3]" />
        </div>

        {/* Headline block */}
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
          Your report is in. Thank you for stepping up.
        </h2>
        <p className="text-gray-500 font-sans text-sm sm:text-base mt-2.5 max-w-md mx-auto leading-relaxed">
          You've done the hard part — we'll take it from here.
        </p>

        {/* COMPLAINT NUMBER */}
        <div className="my-8 bg-gray-50 border border-gray-100 rounded-xl p-5 max-w-md mx-auto">
          <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">
            Official Tracking Number
          </span>
          <div className="font-mono text-xl sm:text-2xl font-bold text-brand-primary tracking-tight mt-1">
            {complaintNumber}
          </div>
          <p className="text-[11px] text-gray-500 font-sans mt-2">
            Save this number — it's your key to track everything.
          </p>
        </div>

        {/* DETAILS BLOCK */}
        <div className="text-left border border-gray-150 rounded-xl overflow-hidden mb-8">
          <div className="bg-gray-50 px-4.5 py-3 border-b border-gray-100 flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-gray-600 uppercase tracking-wider">
              Dispatched Record Details
            </span>
            <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-bold border border-emerald-100 uppercase">
              Authenticated
            </span>
          </div>

          <div className="p-5 space-y-4 text-sm">
            <div className="grid grid-cols-3 gap-2">
              <span className="text-xs font-mono text-gray-400 font-semibold uppercase">What</span>
              <span className="col-span-2 font-sans font-bold text-gray-800">{category}</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <span className="text-xs font-mono text-gray-400 font-semibold uppercase">Where</span>
              <span className="col-span-2 font-sans text-gray-700 leading-snug">
                {address}, {city} – {pincode}, {state}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 items-start">
              <span className="text-xs font-mono text-gray-400 font-semibold uppercase">Sent to</span>
              <div className="col-span-2 space-y-1">
                <span className="font-sans text-gray-800 font-semibold flex items-start space-x-1">
                  <CornerDownRight className="h-4 w-4 text-brand-primary flex-shrink-0 mt-0.5" />
                  <span>{assignedAuthority}</span>
                </span>
                <span className="text-[11px] text-gray-500 font-mono block pl-5">
                  Official Inbox: <strong className="text-gray-700">{getAuthorityEmail(assignedAuthority, city)}</strong>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <span className="text-xs font-mono text-gray-400 font-semibold uppercase">How</span>
              <span className="col-span-2 font-sans text-gray-600 leading-snug">
                Dispatched to the authority with your photo and location attached
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic dispatch update info */}
        <p className="text-xs text-gray-500 text-left bg-brand-primary/5 rounded-lg p-3.5 border border-brand-primary/10 leading-relaxed font-sans mb-8">
          We've notified the right department. You can follow its progress anytime — status updates, their response, and resolution will all appear here.
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={onTrack}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-3 bg-brand-primary hover:bg-brand-primary-light text-white font-semibold rounded-lg shadow transition-all cursor-pointer text-sm"
          >
            <FileText className="h-4 w-4" />
            <span>Track this complaint</span>
          </button>

          <button
            onClick={onLodgeAnother}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-3 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-lg shadow-sm transition-all cursor-pointer text-sm font-semibold"
          >
            <span>Lodge another</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
