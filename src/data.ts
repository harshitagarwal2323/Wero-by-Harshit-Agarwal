import { CivicIssue } from './types';

export const INITIAL_ISSUES: CivicIssue[] = [
  {
    id: 'CMP-LOC-260627-0012',
    title: 'Pothole on Main Boulevard Avenue',
    category: 'Pothole/Road',
    status: 'reported',
    location: 'Near Sector 4 Junction, Main Boulevard Avenue',
    pincode: '400001',
    city: 'Metropolis',
    state: 'Maharashtra',
    confirmedCount: 14,
    reportedAt: '2 hours ago',
    description: 'Deep pothole in the left lane that causes cars to swerve suddenly, very dangerous for two-wheelers at night.',
    assignedAuthority: 'Municipal Corporation (Roads Dept.)',
    lat: 19.0820,
    lng: 72.8820
  },
  {
    id: 'CMP-LOC-260627-0008',
    title: 'Broken streetlight, Central Residential Area',
    category: 'Streetlight',
    status: 'in-progress',
    location: 'Lane 4, near Central Sector blocks',
    pincode: '400005',
    city: 'Metropolis',
    state: 'Maharashtra',
    confirmedCount: 8,
    reportedAt: '1 day ago',
    description: 'Three consecutive streetlights are dark, making the road completely pitch black after 7 PM.',
    assignedAuthority: 'Regional Power & Electricity Grid',
    lat: 19.0680,
    lng: 72.8950
  },
  {
    id: 'CMP-LOC-260626-0042',
    title: 'Water leakage near Metro Transit Bus Stand',
    category: 'Water',
    status: 'forwarded',
    location: 'Main Transit Hub, Exit Gate 2',
    pincode: '400001',
    city: 'Metropolis',
    state: 'Maharashtra',
    confirmedCount: 29,
    reportedAt: '4 hours ago',
    description: 'Fresh water pipe bursting underground, flooding the walkway and wasting hundreds of liters of water hourly.',
    assignedAuthority: 'Public Water Supply & Engineering Dept',
    lat: 19.0710,
    lng: 72.8650
  },
  {
    id: 'CMP-LOC-260623-0912',
    title: 'Garbage pile-up near Metro Park South Entrance',
    category: 'Garbage/Sanitation',
    status: 'resolved',
    location: 'South Entrance Gate, Metro Park',
    pincode: '400008',
    city: 'Metropolis',
    state: 'Maharashtra',
    confirmedCount: 42,
    reportedAt: '3 days ago',
    description: 'Overflowing dumpsters spilling onto the main pavement. Spreading foul odor for joggers and pedestrians.',
    assignedAuthority: 'Municipal Waste Management & Sanitation Wing',
    lat: 19.0550,
    lng: 72.8550
  },
  {
    id: 'CMP-LOC-260622-0855',
    title: 'Fluctuating High Voltage lines',
    category: 'Electricity',
    status: 'reopened',
    location: 'Block-B Main Power Transformer',
    pincode: '400012',
    city: 'Metropolis',
    state: 'Maharashtra',
    confirmedCount: 19,
    reportedAt: '5 days ago',
    description: 'Frequent high voltage surges causing household electronics to fail. Was marked resolved but issue resumed.',
    assignedAuthority: 'Regional Power & Electricity Grid',
    lat: 19.0950,
    lng: 72.8890
  },
  // Jaipur Issues
  {
    id: 'CMP-JAI-230626-0012',
    title: 'Pothole on MI Road Near Panch Batti',
    category: 'Pothole/Road',
    status: 'reported',
    location: 'Near Panch Batti Junction, MI Road',
    pincode: '302001',
    city: 'Jaipur',
    state: 'Rajasthan',
    confirmedCount: 18,
    reportedAt: '3 hours ago',
    description: 'Very wide potholes near the crossing creating heavy traffic during rush hours. Requires urgent repair.',
    assignedAuthority: 'Municipal Corporation (Roads Dept.)',
    lat: 26.9180,
    lng: 75.7885
  },
  {
    id: 'CMP-JAI-230626-0008',
    title: 'Broken streetlight in Civil Lines Area',
    category: 'Streetlight',
    status: 'in-progress',
    location: 'Lane 2, opposite Ministerial Bungalows, Civil Lines',
    pincode: '302006',
    city: 'Jaipur',
    state: 'Rajasthan',
    confirmedCount: 11,
    reportedAt: '12 hours ago',
    description: 'Two poles are not functioning, causing pitch black lanes where children play.',
    assignedAuthority: 'Municipal Electrical Engineering Division',
    lat: 26.9080,
    lng: 75.7720
  },
  {
    id: 'CMP-JAI-230625-0042',
    title: 'Main water supply pipe leakage',
    category: 'Water',
    status: 'forwarded',
    location: 'Near Sindhi Camp Bus Stand Entrance',
    pincode: '302001',
    city: 'Jaipur',
    state: 'Rajasthan',
    confirmedCount: 32,
    reportedAt: '1 day ago',
    description: 'A pipe joint is fractured and high-pressure drinking water is leaking onto the main road.',
    assignedAuthority: 'Public Water Supply & Engineering Dept',
    lat: 26.9240,
    lng: 75.7980
  },
  {
    id: 'CMP-JAI-230623-0912',
    title: 'Unattended plastic and dry waste pileup',
    category: 'Garbage/Sanitation',
    status: 'resolved',
    location: 'South Gate road, Central Park',
    pincode: '302005',
    city: 'Jaipur',
    state: 'Rajasthan',
    confirmedCount: 24,
    reportedAt: '4 days ago',
    description: 'Tourists leaving behind plastic bottles and garbage. Dumpster is overflowing.',
    assignedAuthority: 'Municipal Waste Management & Sanitation Wing',
    lat: 26.9020,
    lng: 75.8050
  },
  {
    id: 'CMP-JAI-230622-0855',
    title: 'Sparking wire transformer hazards',
    category: 'Electricity',
    status: 'reopened',
    location: 'Bais Godam Industrial Area Sector 2',
    pincode: '302006',
    city: 'Jaipur',
    state: 'Rajasthan',
    confirmedCount: 15,
    reportedAt: '5 days ago',
    description: 'High voltage lines are sparking when wind blows. Extremely risky for nearby street vendors.',
    assignedAuthority: 'Regional Power & Electricity Grid',
    lat: 26.9110,
    lng: 75.7650
  }
];

export const AUTHORITY_MAPPING: Record<string, string> = {
  'Pothole/Road': 'Municipal Corporation (Roads Dept.)',
  'Water': 'Public Water Supply & Engineering Dept',
  'Streetlight': 'Municipal Electrical Engineering Division',
  'Garbage/Sanitation': 'Municipal Waste Management & Sanitation Wing',
  'Electricity': 'Regional Power & Electricity Grid',
  'Other': 'District Public Grievance Desk'
};

export function getAuthorityEmail(department: string, city: string): string {
  const dept = (department || '').toLowerCase();
  const cityName = (city || 'local').toLowerCase().replace(/[^a-z0-9]/g, '');
  
  let prefix = 'grievance';
  if (dept.includes('road')) {
    prefix = 'roads';
  } else if (dept.includes('water')) {
    prefix = 'water';
  } else if (dept.includes('electric') || dept.includes('streetlight')) {
    prefix = 'electrical';
  } else if (dept.includes('waste') || dept.includes('sanitation') || dept.includes('garbage')) {
    prefix = 'sanitation';
  } else if (dept.includes('power') || dept.includes('grid')) {
    prefix = 'power';
  }
  
  return `${prefix}.${cityName}@wero.houseofpk.in`;
}

export const RECENT_NOTICES = [
  {
    id: 'N-01',
    title: 'Monsoon Road Maintenance Drive',
    authority: 'Municipal Corporation',
    date: 'June 27, 2026',
    expiryDate: '2026-07-06T18:00:00',
    content: 'The Municipal Corporation is launching an emergency patch-up drive for potholes on major arterial routes in anticipation of heavy monsoons.',
    urgency: 'high',
    city: 'Metropolis'
  },
  {
    id: 'N-02',
    title: 'Scheduled Water Supply Interruption',
    authority: 'Water Supply Department',
    date: 'June 28, 2026',
    expiryDate: '2026-07-01T20:00:00',
    content: 'Due to pipeline shifting and integration works, water supply will be temporarily interrupted in Central Sector blocks from 9:00 AM to 5:00 PM.',
    urgency: 'medium',
    city: 'Metropolis'
  },
  {
    id: 'N-03',
    title: 'Streetlight Conversion to Smart LEDs',
    authority: 'Municipal Electrical Division',
    date: 'June 20, 2026',
    expiryDate: '2026-07-10T12:00:00',
    content: 'All existing conventional streetlights are being systematically replaced with smart energy-efficient LEDs for better visibility.',
    urgency: 'low',
    city: 'Metropolis'
  },
  {
    id: 'N-04',
    title: 'Heritage Zone Beautification Circular',
    authority: 'Jaipur Smart City Cell',
    date: 'June 25, 2026',
    expiryDate: '2026-07-08T17:00:00',
    content: 'Enforcement drives scheduled in Pink City areas to ensure structural safety, clean footpaths, and compliance with heritage color palettes.',
    urgency: 'high',
    city: 'Jaipur'
  },
  {
    id: 'N-05',
    title: 'Amrit Jal Pipeline Valve Shifting',
    authority: 'PHED Rajasthan',
    date: 'June 22, 2026',
    expiryDate: '2026-07-03T10:00:00',
    content: 'PHED will carry out interconnection works on main trunk lines. Supply to Civil Lines and Vaishali Nagar will run at low pressure.',
    urgency: 'medium',
    city: 'Jaipur'
  },
  {
    id: 'N-06-EXP',
    title: 'Expired Emergency Roadblock Alert',
    authority: 'Traffic Police Division',
    date: 'June 26, 2026',
    expiryDate: '2026-06-27T08:00:00', // Already expired! (Current is June 28)
    content: 'CRITICAL ROADBLOCK: Central Tunnel is closed for structure inspection due to minor masonry crack. Alternate route via bypass.',
    urgency: 'high',
    city: 'Metropolis'
  }
];

export const EMERGENCY_CONTACTS = [
  { name: 'Municipal Disaster Response Desk', phone: '108', type: 'Flooding & Structural Hazards' },
  { name: 'Public Water Supply Emergency Line', phone: '1916', type: 'Main Pipeline Bursts' },
  { name: 'Electrical Grid Emergency Helpline', phone: '1912', type: 'Live Sparks & Transformer Fires' },
  { name: 'National Grievance Escalation Portal', phone: '1800-11-1912', type: 'General Unresolved Disputes' }
];
