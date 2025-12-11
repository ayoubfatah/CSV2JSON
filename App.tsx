import React, { useState, useEffect } from "react";
import Dropzone from "./components/Dropzone";
import JsonViewer from "./components/JsonViewer";
import Stats from "./components/Stats";
import ContactList from "./components/ContactList";
import { parseCsvData } from "./utils/parser";
import { ParseResult, StoredContact, ColumnConfig } from "./types";
import {
  FileSpreadsheet,
  RefreshCw,
  CheckSquare,
  Square,
  PlusCircle,
  Settings2,
} from "lucide-react";

const DEFAULT_COLUMNS: ColumnConfig[] = [
  { id: "name", label: "Name", visible: true },
  { id: "phone", label: "Phone", visible: true },
  { id: "email", label: "Email", visible: true },
  { id: "website", label: "Website / Links", visible: true },
  { id: "address", label: "Address", visible: false },
  { id: "rating", label: "Rating", visible: false },
  { id: "reviews", label: "Reviews", visible: false },
];

const App: React.FC = () => {
  const [result, setResult] = useState<ParseResult | null>(null);
  const [loading, setLoading] = useState(false);

  const [storedContacts, setStoredContacts] = useState<StoredContact[]>(() => {
    try {
      const saved = localStorage.getItem("csv_contacts_app_data");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to load contacts", e);
      return [];
    }
  });

  const [columns, setColumns] = useState<ColumnConfig[]>(() => {
    try {
      const saved = localStorage.getItem("csv_contacts_columns");
      if (saved) {
        const parsed = JSON.parse(saved);
        // Merge saved config with default to ensure new columns appear if added in future
        return DEFAULT_COLUMNS.map((def) => {
          const savedCol = parsed.find((p: ColumnConfig) => p.id === def.id);
          return savedCol ? savedCol : def;
        });
      }
    } catch (e) {
      console.error("Failed to load columns", e);
    }
    return DEFAULT_COLUMNS;
  });

  // Save to local storage
  useEffect(() => {
    localStorage.setItem(
      "csv_contacts_app_data",
      JSON.stringify(storedContacts)
    );
  }, [storedContacts]);

  // Save columns preference whenever it changes
  useEffect(() => {
    localStorage.setItem("csv_contacts_columns", JSON.stringify(columns));
  }, [columns]);

  const handleFileSelected = async (file: File) => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const parsedData = await parseCsvData(file);
      setResult(parsedData);

      // SMART COLUMN DETECTION:
      if (parsedData.valid.length > 0) {
        const hasData = {
          address: parsedData.valid.some((c) => c.address),
          rating: parsedData.valid.some((c) => c.rating),
          reviews: parsedData.valid.some((c) => c.reviews),
          email: parsedData.valid.some((c) => c.email),
          phone: parsedData.valid.some((c) => c.phone),
          website: parsedData.valid.some((c) => c.website || c.facebook),
        };

        setColumns((prev) =>
          prev.map((col) => {
            if (col.id in hasData) {
              return {
                ...col,
                visible: hasData[col.id as keyof typeof hasData],
              };
            }
            return col;
          })
        );
      }
    } catch (error) {
      console.error("Error parsing CSV:", error);
      alert("Failed to parse CSV file. Please check the console for details.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToTable = () => {
    if (!result || !result.valid.length) return;

    const newContacts: StoredContact[] = result.valid.map((contact) => ({
      ...contact,
      id: crypto.randomUUID(),
      isDone: false,
      dateAdded: Date.now(),
    }));

    setStoredContacts((prev) => [...prev, ...newContacts]);
    setResult(null);

    setTimeout(() => {
      const tableElement = document.getElementById("contact-list-section");
      if (tableElement) {
        tableElement.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  const handleDelete = (id: string) => {
    setStoredContacts((prev) => prev.filter((c) => c.id !== id));
  };

  const handleToggleDone = (id: string) => {
    setStoredContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isDone: !c.isDone } : c))
    );
  };

  const handleClearDone = () => {
    if (
      window.confirm("Are you sure you want to remove all completed contacts?")
    ) {
      setStoredContacts((prev) => prev.filter((c) => !c.isDone));
    }
  };

  const handleClearAll = () => {
    if (
      window.confirm(
        "WARNING: Are you sure you want to delete ALL contacts? This action cannot be undone."
      )
    ) {
      // Clear RAM
      setStoredContacts([]);
      // Clear Local Storage explicitly (useEffect will also sync empty array)
      localStorage.removeItem("csv_contacts_app_data");
    }
  };

  const handleResetPreview = () => {
    setResult(null);
  };

  const toggleColumn = (id: string) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === id ? { ...col, visible: !col.visible } : col
      )
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 font-sans">
      {/* Hero Section */}
      <div className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-600/20">
                <FileSpreadsheet className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                  CSV Contact Manager
                </h1>
                <p className="text-xs text-slate-500">
                  Parse, Organize, and Track
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-6">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">
                  Database
                </span>
                <span className="text-lg font-bold text-slate-800 leading-none">
                  {storedContacts.length} Contacts
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* Section 1: Upload */}
        {!result && (
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 transition-all hover:shadow-md">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                Import Data
              </h2>
              <p className="text-slate-500 max-w-md mx-auto">
                Upload your raw CSV file. The system will intelligently scan for
                names, phones, emails, and websites.
              </p>
            </div>
            <Dropzone onFileSelected={handleFileSelected} isLoading={loading} />
          </div>
        )}

        {/* Section 2: Preview & Add */}
        {result && (
          <div className="animate-fade-in-up space-y-6 bg-white p-6 rounded-2xl border border-blue-100 shadow-lg ring-4 ring-blue-50/50">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 p-2 rounded-full text-blue-600">
                  <Settings2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Review Import
                  </h2>
                  <p className="text-sm text-slate-500">
                    Check the data before adding it to your main table.
                  </p>
                </div>
              </div>
              <button
                onClick={handleResetPreview}
                className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Cancel Import</span>
              </button>
            </div>

            <Stats stats={result} />

            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
              <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center">
                <CheckSquare className="w-4 h-4 mr-2" />
                Select Columns to Import
              </h3>
              <div className="flex flex-wrap gap-3">
                {columns.map((col) => (
                  <button
                    key={col.id}
                    onClick={() => toggleColumn(col.id)}
                    className={`
                                flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 select-none
                                ${
                                  col.visible
                                    ? "bg-white text-blue-700 border-blue-200 ring-2 ring-blue-500/10 shadow-sm border"
                                    : "bg-transparent text-slate-400 border border-transparent hover:bg-slate-100"
                                }
                            `}
                  >
                    {col.visible ? (
                      <CheckSquare className="w-4 h-4 text-blue-600" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                    <span>{col.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-center pt-2">
              <button
                onClick={handleAddToTable}
                className="flex items-center space-x-2 px-8 py-4 bg-blue-600 text-white text-lg rounded-xl hover:bg-blue-700 active:bg-blue-800 transition-all font-semibold shadow-xl shadow-blue-600/20 transform hover:-translate-y-1"
              >
                <PlusCircle className="w-6 h-6" />
                <span>Add {result.valid.length} Contacts to Table</span>
              </button>
            </div>

            <div className="mt-8 border-t border-slate-100 pt-8">
              <JsonViewer data={result.valid} onAddToTable={handleAddToTable} />
            </div>
          </div>
        )}

        {/* Section 3: Main List */}
        <div id="contact-list-section" className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-bold text-slate-900">Contact List</h2>
          </div>
          <ContactList
            contacts={storedContacts}
            columns={columns}
            onToggleDone={handleToggleDone}
            onDelete={handleDelete}
            onClearDone={handleClearDone}
            onClearAll={handleClearAll}
          />
        </div>
      </main>
    </div>
  );
};

export default App;
