import { ContactInfo, ParseResult } from '../types';

// Regex Patterns
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_REGEX = /(?:\+?1[-. ]?)?\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})/;
const URL_REGEX = /(https?:\/\/[^\s]+)|(www\.[^\s]+)/;

// Specific formats seen in the CSV
const RATING_REGEX = /^[0-5]\.\d$/; // Matches "4.6", "5.0"
const REVIEWS_REGEX = /^\([0-9,]+\)$/; // Matches "(108)", "(2,439)"
const ADDRESS_REGEX = /\d+\s+[A-Za-z0-9\s]+(?:St|Ave|Rd|Blvd|Way|Dr|Cres|Close|Pkwy|Hwy|Street|Avenue|Road)\b/i;

// Keywords to ignore when looking for a "Name"
const IGNORE_KEYWORDS = new Set([
  'website', 'directions', 'open', 'closed', 'hours', 
  'am', 'pm', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun',
  'map', 'view', 'details', 'more', 'address', 'phone'
]);

export const parseCsvData = (file: File): Promise<ParseResult> => {
  return new Promise((resolve, reject) => {
    if (!window.Papa) {
      reject(new Error("PapaParse not loaded"));
      return;
    }

    window.Papa.parse(file, {
      complete: (results: any) => {
        const rows = results.data as string[][];
        const validContacts: ContactInfo[] = [];
        let skippedCount = 0;

        for (const row of rows) {
          // Heuristic: Skip obviously empty rows or header garbage
          const rowString = row.join('').trim();
          if (!rowString || rowString.length < 5) {
            skippedCount++;
            continue;
          }

          let nameCandidates: string[] = [];
          let emails: string[] = [];
          let phones: string[] = [];
          let websites: string[] = [];
          let facebook = '';
          let address = '';
          let rating = '';
          let reviews = '';

          // Smart Scan: Iterate through every cell in the row
          for (const cell of row) {
            if (!cell || typeof cell !== 'string') continue;
            const value = cell.trim();
            if (!value) continue;
            const lowerValue = value.toLowerCase();

            // 1. Check for Email
            if (EMAIL_REGEX.test(value)) {
              const matches = value.match(EMAIL_REGEX);
              if (matches) emails.push(matches[0]);
              continue;
            }

            // 2. Check for URL
            if (URL_REGEX.test(value)) {
              // FILTER: Ignore Google Image links (lh3.googleusercontent or similar)
              if (value.includes('lh3.googl') || value.includes('googleusercontent') || value.includes('gstatic')) {
                continue;
              }

              if (lowerValue.includes('facebook.com')) {
                facebook = value;
              } else if (!lowerValue.includes('google.com/maps')) {
                websites.push(value);
              }
              continue;
            }

            // 3. Check for Phone
            const digitCount = (value.match(/\d/g) || []).length;
            if (digitCount >= 7 && (PHONE_REGEX.test(value) || (value.includes('-') && digitCount >= 7 && digitCount <= 15))) {
               phones.push(value);
               continue;
            }

            // 4. Check for Rating
            if (RATING_REGEX.test(value)) {
              rating = value;
              continue;
            }

            // 5. Check for Reviews
            if (REVIEWS_REGEX.test(value)) {
              reviews = value.replace(/[()]/g, ''); // Remove parens
              continue;
            }

            // 6. Check for Address (Heuristic)
            // If it matches address regex and isn't too long/short
            if (ADDRESS_REGEX.test(value) && value.length < 100) {
              address = value;
              continue;
            }

            // 7. Check for Name Candidate
            const hasLetters = /[a-zA-Z]/.test(value);
            const isNumber = /^[\d.,()]+$/.test(value); 
            const isKeyword = IGNORE_KEYWORDS.has(lowerValue);
            const isTimeStatus = lowerValue.startsWith('open') || lowerValue.startsWith('close');
            const isShortJunk = value.length < 2;

            if (hasLetters && !isNumber && !isKeyword && !isTimeStatus && !isShortJunk) {
              nameCandidates.push(value);
            }
          }

          const email = emails[0] || '';
          const phone = phones[0] || '';
          const website = websites[0] || '';
          const name = nameCandidates[0] || '';

          // Requirement: Must have at least one contact method
          const hasContactInfo = email || phone || website || facebook;

          if (hasContactInfo && name) {
            validContacts.push({
              name,
              email,
              phone,
              website,
              facebook,
              address,
              rating,
              reviews
            });
          } else {
            skippedCount++;
          }
        }

        resolve({
          valid: validContacts,
          totalRows: rows.length,
          skipped: skippedCount
        });
      },
      error: (err: any) => {
        reject(err);
      }
    });
  });
};