"use client";

import { useEffect, useMemo, useState } from "react";

type Interessent = {
  id: string;
  status: string;
  contact: {
    id: string;
    kind: "PERSON" | "COMPANY";
    firstName: string | null;
    lastName: string | null;
    companyName: string | null;
    email: string | null;
    phone: string | null;
    city: string | null;
  };
  locations: { id: string; city: string; radiusKm: number | null }[];
  propertyTypes: string[];
  criteria: {
    propertyType: string;
    minPrice: string | null;
    maxPrice: string | null;
  }[];
  employee: { firstName: string; lastName: string } | null;
};

type KontaktForm = {
  kind: "PERSON" | "COMPANY";
  salutation: string;
  title: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  companyName: string;
  legalForm: string;
  email: string;
  phone: string;
  street: string;
  postalCode: string;
  city: string;
  notes: string;
};

const emptyKontaktForm: KontaktForm = {
  kind: "PERSON",
  salutation: "",
  title: "",
  firstName: "",
  lastName: "",
  dateOfBirth: "",
  companyName: "",
  legalForm: "",
  email: "",
  phone: "",
  street: "",
  postalCode: "",
  city: "",
  notes: "",
};

export default function InteressentenClient() {
  const [interessenten, setInteressenten] = useState<Interessent[]>([]);
  const [kontaktForm, setKontaktForm] = useState<KontaktForm>(emptyKontaktForm);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [duplicateMatches, setDuplicateMatches] = useState<any[]>([]);
  const [showDuplicateConfirmation, setShowDuplicateConfirmation] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function openNewForm() {
    setKontaktForm(emptyKontaktForm);
    setFormError("");
    setDuplicateMatches([]);
    setShowDuplicateConfirmation(false);
    setShowForm(true);
  }

  useEffect(() => {
    async function loadInteressenten() {
      try {
        const response = await fetch("/api/interessenten");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Interessenten konnten nicht geladen werden.");
        }

        setInteressenten(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Interessenten konnten nicht geladen werden."
        );
      } finally {
        setLoading(false);
      }
    }

    loadInteressenten();
  }, []);

  const filteredInteressenten = useMemo(() => {
    const term = search.toLowerCase();

    return interessenten.filter((item) => {
      const contact = item.contact;
      const name =
        contact.kind === "COMPANY"
          ? contact.companyName || ""
          : `${contact.firstName || ""} ${contact.lastName || ""}`;

      const locations = item.locations.map((location) => location.city).join(" ");

      return `${name} ${contact.email || ""} ${contact.phone || ""} ${locations}`
        .toLowerCase()
        .includes(term);
    });
  }, [interessenten, search]);

  return (
    <div className="space-y-6">
         
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
        <button
        type="button"
        onClick={() => {
            if (showForm) {
            setShowForm(false);
            setKontaktForm(emptyKontaktForm);
            setFormError("");
            setDuplicateMatches([]);
            setShowDuplicateConfirmation(false);
            } else {
            window.location.href = "/";
            }
        }}
        className="mb-4 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
        ← Zurück
        </button>

        <p className="text-sm font-semibold text-blue-600">ImmoFinaPro</p>
        <h1 className="text-2xl font-bold text-gray-900">
        Interessenten
        </h1>
        <p className="mt-1 text-sm text-gray-500">
        Suchprofile und Immobilienwünsche verwalten
        </p>
    </div>

    {!showForm && (
        <button
        type="button"
        onClick={openNewForm}
        className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
        >
        + Neuer Interessent
        </button>
    )}
    </div>

    {!showForm && (
        <button
        type="button"
        onClick={openNewForm}
        className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
        >
        + Neuer Interessent
        </button>
    )}
    </div>

         {showForm && (
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Neuen Interessenten aufnehmen
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-sm text-gray-500 hover:text-gray-800"
            >
              Schließen
            </button>
          </div>

          <p className="text-sm text-gray-500">
            Kontaktdaten und Dublettenprüfung richten wir als Nächstes ein.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Interessenten gesamt</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {interessenten.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Aktiv suchend</p>
          <p className="mt-2 text-3xl font-bold text-green-600">
            {interessenten.filter((item) => item.status === "ACTIVE").length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Pausiert</p>
          <p className="mt-2 text-3xl font-bold text-amber-600">
            {interessenten.filter((item) => item.status === "PAUSED").length}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <input
          type="search"
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          placeholder="Name, E-Mail, Telefon oder Suchort suchen ..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-900">
            Interessentenübersicht
          </h2>
          <span className="text-sm text-gray-500">
            {filteredInteressenten.length} Einträge
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Interessenten werden geladen ...
          </div>
        ) : error ? (
          <div className="p-10 text-center text-sm text-red-600">
            {error}
          </div>
        ) : filteredInteressenten.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Noch keine Interessenten vorhanden.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Interessent</th>
                  <th className="px-5 py-4">Suchorte</th>
                  <th className="px-5 py-4">Immobilientypen</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Mitarbeiter</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredInteressenten.map((item) => {
                  const contact = item.contact;
                  const name =
                    contact.kind === "COMPANY"
                      ? contact.companyName || "Unternehmen"
                      : `${contact.firstName || ""} ${contact.lastName || ""}`.trim();

                  return (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">{name}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          {contact.email || contact.phone || "Keine Kontaktdaten"}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {item.locations.map((location) => location.city).join(", ") || "–"}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {item.propertyTypes.join(", ") || "–"}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {item.status === "ACTIVE"
                          ? "Aktiv"
                          : item.status === "PAUSED"
                            ? "Pausiert"
                            : "Abgeschlossen"}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {item.employee
                          ? `${item.employee.firstName} ${item.employee.lastName}`
                          : "Nicht zugewiesen"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
