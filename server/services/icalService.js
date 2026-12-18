import { toDateString } from '../utils/helpers.js';

const formatIcalDate = (dateStr) => dateStr.replace(/-/g, '');

const nextDayStr = (dateStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  return toDateString(dt);
};

const escapeIcalText = (text = '') =>
  String(text)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');

/**
 * Generates an RFC 5545 compliant VCALENDAR string from event descriptors.
 * Each event: { uid, startDate: 'YYYY-MM-DD', endDate: 'YYYY-MM-DD', summary, description }
 */
export const buildICalFeed = (calendarName, events = []) => {
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Hotel Shiv Ganga Retreat//Channel Manager//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcalText(calendarName)}`,
  ];

  for (const ev of events) {
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${ev.uid}`);
    lines.push(`DTSTAMP:${nowStamp}`);
    lines.push(`DTSTART;VALUE=DATE:${formatIcalDate(ev.startDate)}`);
    lines.push(`DTEND;VALUE=DATE:${formatIcalDate(ev.endDate || nextDayStr(ev.startDate))}`);
    lines.push(`SUMMARY:${escapeIcalText(ev.summary || 'Reserved')}`);
    if (ev.description) {
      lines.push(`DESCRIPTION:${escapeIcalText(ev.description)}`);
    }
    lines.push('STATUS:CONFIRMED');
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
};

const parseIcalDateValue = (rawVal = '') => {
  const cleaned = rawVal.trim().split(':').pop() || '';
  const m = cleaned.match(/^(\d{4})(\d{2})(\d{2})/);
  if (!m) return null;
  return `${m[1]}-${m[2]}-${m[3]}`;
};

/**
 * Parses an RFC 5545 iCal feed into structured booking events.
 */
export const parseICalFeed = (icsText = '') => {
  // Unfold lines per RFC 5545 (CRLF or LF followed by space/tab)
  const unfolded = String(icsText).replace(/\r?\n[ \t]/g, '');
  const lines = unfolded.split(/\r?\n/);

  const events = [];
  let current = null;

  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      current = {};
      continue;
    }
    if (line === 'END:VEVENT') {
      if (current && current.uid && current.startDate && current.endDate) {
        events.push(current);
      }
      current = null;
      continue;
    }
    if (!current) continue;

    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;

    const rawKey = line.slice(0, colonIdx).toUpperCase();
    const key = rawKey.split(';')[0];
    const value = line.slice(colonIdx + 1).trim();

    if (key === 'UID') current.uid = value;
    else if (key === 'DTSTART') current.startDate = parseIcalDateValue(value);
    else if (key === 'DTEND') current.endDate = parseIcalDateValue(value);
    else if (key === 'SUMMARY') current.summary = value.replace(/\\,/g, ',').replace(/\\n/g, ' ');
    else if (key === 'DESCRIPTION') current.description = value.replace(/\\,/g, ',').replace(/\\n/g, ' ');
    else if (key === 'STATUS') current.status = value.toUpperCase();
  }

  return events;
};
