export interface ContactInfo {
  id?: string;
  name: string;
  email?: string;
  phone?: string;
  website?: string;
  facebook?: string;
  address?: string;
  rating?: string;
  reviews?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface StoredContact extends ContactInfo {
  id: string;
  isDone: boolean;
  dateAdded: number;
}

export interface ParseResult {
  valid: ContactInfo[];
  totalRows: number;
  skipped: number;
}

export type ColumnId = keyof ContactInfo | 'actions' | 'status';

export interface ColumnConfig {
  id: string;
  label: string;
  visible: boolean;
}

// Declaration for the global PapaParse object loaded via script tag
declare global {
  interface Window {
    Papa: any;
  }
}