import { CivicIssue } from '../types';

/**
 * Creates a Google Spreadsheet populated with routed civic complaints.
 * Suitable for dispatching to repair technicians without giving them portal access.
 */
export async function createSheetFromIssues(
  title: string,
  issues: CivicIssue[],
  accessToken: string
): Promise<string> {
  // 1. Create a blank Spreadsheet
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: title,
      },
    }),
  });

  if (!createRes.ok) {
    throw new Error('Unable to create the Google Sheet. Please check your Google account permissions and try again.');
  }

  const spreadsheet = await createRes.json();
  const spreadsheetId = spreadsheet.spreadsheetId;
  const spreadsheetUrl = spreadsheet.spreadsheetUrl;

  // 2. Prepare the grid data rows
  const headers = [
    'Complaint ID',
    'Title',
    'Category',
    'Current Status',
    'City Context',
    'Pincode Area',
    'Location Coordinates (Lat, Lng)',
    'Assigned Municipal Authority',
    'Date Logged',
    'Citizen Narrative & Complaint Description',
    'Resident Validations (Upvotes)',
  ];

  const dataRows = issues.map((issue) => [
    issue.id,
    issue.title,
    issue.category,
    issue.status,
    issue.city,
    issue.pincode,
    `${issue.lat}, ${issue.lng}`,
    issue.assignedAuthority || 'Not Assigned',
    issue.reportedAt || 'Just now',
    issue.description,
    issue.confirmedCount,
  ]);

  const allRows = [headers, ...dataRows];

  // 3. Append/populate rows inside 'Sheet1'
  const appendRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:append?valueInputOption=USER_ENTERED`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: 'Sheet1!A1',
        majorDimension: 'ROWS',
        values: allRows,
      }),
    }
  );

  if (!appendRes.ok) {
    throw new Error('Unable to update the Google Sheet grid. Please try again.');
  }

  return spreadsheetUrl;
}

/**
 * Creates a Google Spreadsheet populated with active community notices & advisories.
 * Helps citizens download and access localized warnings offline.
 */
export async function createSheetFromNotices(
  title: string,
  notices: any[],
  accessToken: string
): Promise<string> {
  // 1. Create a blank Spreadsheet
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: title,
      },
    }),
  });

  if (!createRes.ok) {
    throw new Error('Unable to create the Google Sheet for notices. Please check your Google account permissions and try again.');
  }

  const spreadsheet = await createRes.json();
  const spreadsheetId = spreadsheet.spreadsheetId;
  const spreadsheetUrl = spreadsheet.spreadsheetUrl;

  // 2. Prepare the grid data rows
  const headers = [
    'Notice ID',
    'Advisory Title',
    'Published Date',
    'Expected Expiry Time',
    'Urgency Level',
    'Issuing Authority',
    'City Jurisdiction',
    'Advisory Content & Guidelines',
  ];

  const dataRows = notices.map((notice) => [
    notice.id,
    notice.title,
    notice.date || 'Just now',
    notice.expiryDate || 'N/A',
    notice.urgency || 'medium',
    notice.authority,
    notice.city,
    notice.content,
  ]);

  const allRows = [headers, ...dataRows];

  // 3. Append/populate rows inside 'Sheet1'
  const appendRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:append?valueInputOption=USER_ENTERED`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: 'Sheet1!A1',
        majorDimension: 'ROWS',
        values: allRows,
      }),
    }
  );

  if (!appendRes.ok) {
    throw new Error('Unable to update the notice board Google Sheet grid. Please try again.');
  }

  return spreadsheetUrl;
}
