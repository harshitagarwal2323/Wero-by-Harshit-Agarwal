import React, { useState } from 'react';
import { 
  MessageSquare, 
  ExternalLink, 
  Check, 
  Clipboard, 
  QrCode, 
  ShieldCheck, 
  ArrowRight, 
  Info,
  Phone,
  CheckCircle2,
  FileText
} from 'lucide-react';

interface WhatsAppSimulatorProps {
  onIssueCreated: () => void;
  onTrackIssue: (issueId: string) => void;
}

export default function WhatsAppSimulator({ onIssueCreated, onTrackIssue }: WhatsAppSimulatorProps) {
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  const WHATSAPP_NUMBER = "+91 70230 86167";
  const CLEAN_WHATSAPP_NUMBER = "917023086167";

  const TEMPLATE_MESSAGE = `🏛️ *Wero Hyperlocal Civic Intake*
I want to report a community problem. Please guide me to upload my photo and location details.`;

  const WHATSAPP_LINK = `https://wa.me/${CLEAN_WHATSAPP_NUMBER}?text=${encodeURIComponent(TEMPLATE_MESSAGE)}`;

  const handleCopyNumber = () => {
    navigator.clipboard.writeText("+917023086167");
    setCopiedNumber(true);
    setTimeout(() => setCopiedNumber(false), 2000);
  };

  const handleCopyTemplate = () => {
    navigator.clipboard.writeText(TEMPLATE_MESSAGE);
    setCopiedTemplate(true);
    setTimeout(() => setCopiedTemplate(false), 2000);
  };

  return (
    <div id="whatsapp-integration-container" className="max-w-4xl mx-auto space-y-8 animate-fade-in text-left pb-12">
      {/* HEADER SECTION */}
      <div id="whatsapp-header" className="space-y-3">
        <span id="whatsapp-status-badge" className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-emerald-50 text-emerald-800 border border-emerald-200">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Official WhatsApp Integration Active</span>
        </span>
        <h1 id="whatsapp-main-title" className="font-serif text-3xl font-extrabold text-brand-dark-slate tracking-tight">
          Report via WhatsApp
        </h1>
        <p id="whatsapp-subtitle" className="text-sm font-sans text-gray-500 max-w-2xl leading-relaxed">
          Wero's automated civic intake gateway is officially linked. Residents can report community infrastructure issues directly using their mobile devices. Simply message our official WhatsApp number below, submit photo or location evidence, and Wero's live AI engine will parse the details and route the formal complaint directly to the designated responsible authority.
        </p>
      </div>

      {/* CORE WHATSAPP INTEGRATION PANELS */}
      <div id="whatsapp-panels-grid" className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
        
        {/* LEFT COLUMN: STEP-BY-STEP WORKFLOW GUIDE */}
        <div id="workflow-guide-panel" className="md:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h3 id="workflow-title" className="font-serif text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center space-x-2">
              <ShieldCheck className="h-5 w-5 text-brand-primary" />
              <span>How the Civic Intake Works</span>
            </h3>

            <div id="workflow-steps" className="space-y-5">
              {/* STEP 1 */}
              <div id="step-1" className="flex items-start space-x-3.5">
                <div className="h-6 w-6 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  1
                </div>
                <div className="space-y-1">
                  <h4 className="font-sans text-sm font-bold text-slate-800">Initiate the Chat</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Open our official chat by clicking the launch link or scanning the QR code on your smartphone.
                  </p>
                </div>
              </div>

              {/* STEP 2 */}
              <div id="step-2" className="flex items-start space-x-3.5">
                <div className="h-6 w-6 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  2
                </div>
                <div className="space-y-1">
                  <h4 className="font-sans text-sm font-bold text-slate-800">Submit Evidence</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Our AI assistant will request three details: a **description** of the issue, a clear **photo proof**, and your real-time **GPS location pin**.
                  </p>
                </div>
              </div>

              {/* STEP 3 */}
              <div id="step-3" className="flex items-start space-x-3.5">
                <div className="h-6 w-6 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  3
                </div>
                <div className="space-y-1">
                  <h4 className="font-sans text-sm font-bold text-slate-800">Verification & Confirm</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Wero verifies the incoming data live. Type **"CONFIRM"** to file, and receive your tracking number instantly.
                  </p>
                </div>
              </div>

              {/* STEP 4 */}
              <div id="step-4" className="flex items-start space-x-3.5">
                <div className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  ✓
                </div>
                <div className="space-y-1">
                  <h4 className="font-sans text-sm font-bold text-emerald-900">Direct Department Dispatch</h4>
                  <p className="text-xs text-emerald-700 leading-relaxed">
                    The structured complaint is automatically routed to the designated official public grievance desk in your district.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* SECURE DATABASE INFORMATION */}
          <div id="security-info-box" className="bg-slate-50 border border-slate-150 rounded-xl p-4 flex items-start space-x-3">
            <Info className="h-4.5 w-4.5 text-slate-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h5 className="text-xs font-bold text-slate-800 font-sans">Secure Civic Platform</h5>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                All submissions are encrypted and routed only to public officials authorized to resolve local municipal issues.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: DIRECT ACTION & QR CONNECT */}
        <div id="direct-action-panel" className="md:col-span-5 flex flex-col justify-between bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
          <div className="space-y-5">
            <div className="space-y-1">
              <span id="option-label" className="text-[10px] font-mono tracking-widest text-emerald-800 font-bold uppercase block">
                OFFICIAL CITIZEN PORTAL
              </span>
              <h3 id="panel-action-title" className="font-serif text-lg font-bold text-slate-900">
                Wero Civic Integration
              </h3>
            </div>

            {/* LAUNCH BUTTON */}
            <a
              id="whatsapp-launch-button"
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center justify-center space-x-2.5 py-3.5 bg-[#25d366] hover:bg-[#20ba59] active:scale-[0.98] text-white font-sans font-bold rounded-xl shadow-md hover:shadow-lg transition-all text-sm uppercase cursor-pointer"
            >
              <MessageSquare className="h-4.5 w-4.5 text-white" />
              <span>Launch WhatsApp Chat</span>
              <ExternalLink className="h-3.5 w-3.5 text-white/90 ml-1" />
            </a>

            {/* QR CODE GENERATOR */}
            <div id="qr-section" className="bg-white border border-slate-150 p-4 rounded-xl flex flex-col items-center justify-center space-y-3">
              <img
                id="whatsapp-qr"
                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(WHATSAPP_LINK)}`}
                alt="Wero WhatsApp QR Code"
                className="h-32 w-32 bg-white p-1.5 rounded-lg border border-slate-100"
                referrerPolicy="no-referrer"
              />
              <div className="text-center space-y-1">
                <p id="qr-scan-hint" className="text-[9px] font-mono font-bold text-emerald-700 uppercase tracking-widest">
                  Scan to Connect
                </p>
                <p className="text-[10px] text-gray-500 leading-tight">
                  Scan this QR code with your smartphone camera to load the report template.
                </p>
              </div>
            </div>

            {/* NUMBER COPY AND DETAILS */}
            <div id="whatsapp-details-box" className="bg-white border border-slate-200/60 rounded-xl p-3.5 flex items-center justify-between shadow-3xs">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[9px] font-mono font-bold text-emerald-700 uppercase tracking-wider">
                    OFFICIAL WHATSAPP NUMBER
                  </p>
                  <p className="text-xs font-mono font-bold text-slate-800 tracking-wide">
                    {WHATSAPP_NUMBER}
                  </p>
                </div>
              </div>
              <button
                id="copy-number-btn"
                onClick={handleCopyNumber}
                className="p-2 text-slate-400 hover:text-brand-primary hover:bg-slate-50 border border-slate-100 rounded-lg transition-all cursor-pointer"
                title="Copy Official WhatsApp Number"
              >
                {copiedNumber ? <Check className="h-4 w-4 text-emerald-600" /> : <Clipboard className="h-4 w-4" />}
              </button>
            </div>

            {/* PRE-FILLED TEMPLATE PREVIEW */}
            <div id="template-preview-box" className="bg-white border border-slate-200/60 rounded-xl p-3.5 space-y-2 text-left">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono tracking-wider text-slate-400 font-bold uppercase flex items-center space-x-1">
                  <FileText className="h-3.5 w-3.5 text-slate-400" />
                  <span>PRESET CHAT TEMPLATE</span>
                </span>
                <button
                  id="copy-template-btn"
                  onClick={handleCopyTemplate}
                  className="text-slate-400 hover:text-brand-primary p-1.5 rounded hover:bg-slate-50 transition-all cursor-pointer flex items-center space-x-1"
                  title="Copy Preset Template"
                >
                  {copiedTemplate ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Clipboard className="h-3.5 w-3.5" />}
                  <span className="text-[10px] font-sans font-medium">{copiedTemplate ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5 font-sans text-[11px] text-slate-700 leading-relaxed italic whitespace-pre-wrap">
                {TEMPLATE_MESSAGE}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
