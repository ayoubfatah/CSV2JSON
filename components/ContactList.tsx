import React, { useState } from "react";
import { StoredContact, ColumnConfig } from "../types";
import {
  CheckCircle,
  Circle,
  Trash2,
  Globe,
  Phone,
  Mail,
  Search,
  Filter,
  Facebook,
  MapPin,
  Star,
  Users,
  AlertOctagon,
} from "lucide-react";

interface ContactListProps {
  contacts: StoredContact[];
  columns: ColumnConfig[];
  onToggleDone: (id: string) => void;
  onDelete: (id: string) => void;
  onClearDone: () => void;
  onClearAll: () => void;
}

type FilterType = "active" | "done";

const ContactList: React.FC<ContactListProps> = ({
  contacts,
  columns,
  onToggleDone,
  onDelete,
  onClearDone,
  onClearAll,
}) => {
  const [filter, setFilter] = useState<FilterType>("active");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredContacts = contacts.filter((contact) => {
    // 1. Filter by status
    if (filter === "active" && contact.isDone) return false;
    if (filter === "done" && !contact.isDone) return false;

    // 2. Filter by search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        contact.name.toLowerCase().includes(term) ||
        (contact.phone && contact.phone.toLowerCase().includes(term)) ||
        (contact.email && contact.email.toLowerCase().includes(term)) ||
        (contact.address && contact.address.toLowerCase().includes(term)) ||
        (contact.website && contact.website.toLowerCase().includes(term))
      );
    }
    return true;
  });

  // Sort by date added (newest first)
  const sortedContacts = [...filteredContacts].sort(
    (a, b) => b.dateAdded - a.dateAdded
  );

  const activeCount = contacts.filter((c) => !c.isDone).length;
  const doneCount = contacts.filter((c) => c.isDone).length;

  // Filter visible columns
  const visibleColumns = columns.filter((c) => c.visible);

  const renderCell = (contact: StoredContact, columnId: string) => {
    switch (columnId) {
      case "name":
        return (
          <div>
            <div className="font-semibold text-slate-800">{contact.name}</div>
            <div className="text-[10px] text-slate-400 mt-0.5 flex items-center uppercase tracking-wider font-medium">
              Added {new Date(contact.dateAdded).toLocaleDateString()}
            </div>
          </div>
        );
      case "email":
        return contact.email ? (
          <div className="flex items-center text-slate-600 text-sm group/link">
            <Mail className="w-3.5 h-3.5 mr-2 text-slate-400 group-hover/link:text-blue-500 transition-colors" />
            <a
              href={`mailto:${contact.email}`}
              className="hover:text-blue-600 truncate max-w-[200px] block font-medium"
            >
              {contact.email}
            </a>
          </div>
        ) : (
          <span className="text-slate-300 text-xs italic">-</span>
        );
      case "phone":
        // Prepare WhatsApp Link
        let rawNumber = contact.phone ? contact.phone.replace(/\D/g, "") : "";
        // If it's a standard 10-digit North American number, prepend country code 1
        if (rawNumber.length === 10) {
          rawNumber = "1" + rawNumber;
        }
        const whatsappUrl = rawNumber
          ? `https://wa.me/${rawNumber}?text=Hello`
          : "#";

        return contact.phone ? (
          <div className="flex items-center text-slate-600 text-sm group/link">
            <Phone className="w-3.5 h-3.5 mr-2 text-slate-400 group-hover/link:text-green-600 transition-colors" />
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-green-600 whitespace-nowrap font-medium"
              title="Open WhatsApp Chat"
            >
              {contact.phone}
            </a>
          </div>
        ) : (
          <span className="text-slate-300 text-xs italic">-</span>
        );
      case "address":
        return contact.address ? (
          <div
            className="flex items-center text-slate-600 text-sm"
            title={contact.address}
          >
            <MapPin className="w-3.5 h-3.5 mr-2 text-slate-400 flex-shrink-0" />
            <span className="truncate max-w-[200px]">{contact.address}</span>
          </div>
        ) : (
          <span className="text-slate-300 text-xs italic">-</span>
        );
      case "rating":
        return contact.rating ? (
          <div className="flex items-center text-slate-700 text-sm font-medium">
            <Star className="w-3.5 h-3.5 mr-1.5 text-amber-400 fill-current" />
            {contact.rating}
          </div>
        ) : (
          <span className="text-slate-300 text-xs italic">-</span>
        );
      case "reviews":
        return contact.reviews ? (
          <div className="flex items-center text-slate-600 text-sm">
            <Users className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
            {contact.reviews}
          </div>
        ) : (
          <span className="text-slate-300 text-xs italic">-</span>
        );
      case "website":
        return (
          <div className="flex flex-col space-y-1">
            {contact.website && !contact.website.includes("thumbnail") && (
              <div className="flex items-center text-slate-600 text-sm group/link">
                <Globe className="w-3.5 h-3.5 mr-2 text-blue-400 group-hover/link:text-blue-600 transition-colors" />
                <a
                  href={contact.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline text-blue-600 truncate max-w-[180px] block"
                >
                  Website
                </a>
              </div>
            )}
            {contact.facebook && (
              <div className="flex items-center text-slate-600 text-sm group/link">
                <Facebook className="w-3.5 h-3.5 mr-2 text-blue-700" />
                <a
                  href={contact.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline text-blue-800 truncate max-w-[180px] block"
                >
                  Facebook
                </a>
              </div>
            )}
            {!contact.website && !contact.facebook && (
              <span className="text-slate-300 text-xs italic">-</span>
            )}
          </div>
        );
      default:
        return (
          <span className="text-sm text-slate-600">{contact[columnId]}</span>
        );
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-2">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setFilter("active")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                filter === "active"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              To Do ({activeCount})
            </button>
            <button
              onClick={() => setFilter("done")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                filter === "done"
                  ? "bg-white text-green-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Done ({doneCount})
            </button>
          </div>
        </div>

        <div className="relative w-full md:w-auto md:min-w-[300px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search contacts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {sortedContacts.length === 0 ? (
          <div className="p-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 mb-4">
              <Filter className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-medium text-slate-900">
              No contacts found
            </h3>
            <p className="text-slate-500 mt-1">
              {contacts.length === 0
                ? "Upload a CSV to add contacts to your list."
                : `No ${filter} contacts match your search.`}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="py-3 px-4 font-semibold text-slate-600 text-sm w-12 text-center">
                    Done
                  </th>

                  {visibleColumns.map((col) => (
                    <th
                      key={col.id}
                      className="py-3 px-4 font-semibold text-slate-600 text-sm min-w-[140px] whitespace-nowrap"
                    >
                      {col.label}
                    </th>
                  ))}

                  <th className="py-3 px-4 font-semibold text-slate-600 text-sm w-16 text-center">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedContacts.map((contact) => (
                  <tr
                    key={contact.id}
                    className="hover:bg-slate-50 group transition-colors"
                  >
                    {/* Done Toggle */}
                    <td className="py-3 px-4 text-center align-middle">
                      <button
                        onClick={() => onToggleDone(contact.id)}
                        className={`p-1 rounded-full transition-colors ${
                          contact.isDone
                            ? "text-green-500 hover:bg-green-50"
                            : "text-slate-300 hover:text-blue-500 hover:bg-blue-50"
                        }`}
                        title={
                          contact.isDone ? "Mark as To Do" : "Mark as Done"
                        }
                      >
                        {contact.isDone ? (
                          <CheckCircle className="w-5 h-5 fill-current" />
                        ) : (
                          <Circle className="w-5 h-5" />
                        )}
                      </button>
                    </td>

                    {/* Dynamic Columns */}
                    {visibleColumns.map((col) => (
                      <td key={col.id} className="py-3 px-4 align-middle">
                        {renderCell(contact, col.id)}
                      </td>
                    ))}

                    {/* Delete */}
                    <td className="py-3 px-4 text-center align-middle">
                      <button
                        onClick={() => onDelete(contact.id)}
                        className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        title="Delete contact"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      {contacts.length > 0 && (
        <div className="flex flex-col md:flex-row justify-end items-center gap-4 pt-2">
          {/* Clear Done - Only shows if there are actually done items */}
          {doneCount > 0 && (
            <button
              onClick={onClearDone}
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Clear Completed ({doneCount})</span>
            </button>
          )}

          {/* Clear All - Always shows if data exists */}
          <button
            onClick={onClearAll}
            className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
          >
            <AlertOctagon className="w-4 h-4" />
            <span>Delete All Data</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ContactList;
