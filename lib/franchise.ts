// Franchise page content (/franchise). Terms are left empty until the business confirms them;
// the page then says the details are shared on a call instead of showing invented figures.

export type FranchiseTerms = {
  /** e.g. "Carpet area of around 1,000 sq. ft." — one line per requirement */
  space: string[];
  /** e.g. "Total initial investment of ₹15–20 lakh, including fit-out and fees" */
  investment: string[];
  /** e.g. "Display stock supplied by Airawat" */
  support: string[];
};

export const FRANCHISE_TERMS: FranchiseTerms = {
  space: [],
  investment: [],
  support: [],
};

export const FRANCHISE_EMAIL = ""; // e.g. "franchise@airawathandicraft.com"; falls back to the main email
