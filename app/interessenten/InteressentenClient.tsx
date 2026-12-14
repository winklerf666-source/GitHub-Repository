"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";

type Interessent = {
  id: string;
  status: string;
  roles: string[];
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
  const [roles, setRoles] = useState<string[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [duplicateMatches, setDuplicateMatches] = useState<any[]>([]);
  const [selectedContactId, setSelectedContactId] = useState("");
  const [showDuplicateConfirmation, setShowDuplicateConfirmation] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function openNewForm() {
    setKontaktForm(emptyKontaktForm);
    setRoles([]);
    setFormError("");
    setDuplicateMatches([]);
    setShowDuplicateConfirmation(false);
    setShowForm(true);
  }

  async function checkKontaktMatches() {
    setFormError("");
    setDuplicateMatches([]);
    setShowDuplicateConfirmation(false);

    if (
      (kontaktForm.kind === "PERSON" && !kontaktForm.lastName.trim()) ||
      (kontaktForm.kind === "COMPANY" && !kontaktForm.companyName.trim())
    ) {
      setFormError(
        kontaktForm.kind === "PERSON"
          ? "Bitte gib mindestens den Nachnamen ein."
          : "Bitte gib den Unternehmensnamen ein."
      );
      return false;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/interessenten/pruefen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(kontaktForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Kontakte konnten nicht geprüft werden.");
      }

      if (data.matches?.length > 0) {
        setDuplicateMatches(data.matches);
        setShowDuplicateConfirmation(true);
        return true;
      }

      return false;
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Kontakte konnten nicht geprüft werden."
      );
      return true;
    } finally {
      setSaving(false);
    }
  }

    async function saveInteressent(contactId?: string) {
    setFormError("");

    if (roles.length === 0) {
        setFormError("Bitte wähle mindestens eine Interessentenrolle aus.");
        return;
    }

    setSaving(true);

    try {
        const response = await fetch("/api/interessenten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            ...kontaktForm,
            roles,
            contactId: contactId || undefined,
        }),
        });

        const data = await response.json();

        if (!response.ok) {
        throw new Error(data.error || "Interessent konnte nicht gespeichert werden.");
        }

        setInteressenten((current) => [data, ...current]);
        setShowForm(false);
        setKontaktForm(emptyKontaktForm);
        setRoles([]);
        setDuplicateMatches([]);
        setShowDuplicateConfirmation(false);
        setSelectedContactId("");
    } catch (err) {
        setFormError(
        err instanceof Error
            ? err.message
            : "Interessent konnte nicht gespeichert werden."
        );
    } finally {
        setSaving(false);
    }
    }

    async function handleSaveClick() {
    setFormError("");

    const hasMatches = await checkKontaktMatches();

    if (!hasMatches) {
        await saveInteressent();
    }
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
    <main style={styles.page}>
         
    <header style={styles.header}>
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
    </header>
    
      {showForm && (
        <section style={styles.form}>
          <div style={styles.header}>
            <div>
              <p style={styles.eyebrow}>NEUANLAGE</p>
              <h2 style={styles.sectionHeading}>
                Neuen Interessenten aufnehmen
              </h2>
              <p style={styles.subtitle}>
                Zuerst erfassen wir die Kontaktdaten.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              style={styles.secondaryButton}
            >
              Schließen
            </button>
          </div>

          <div style={styles.field}>
            <label style={styles.fieldLabel}>Kontaktart *</label>
            <select
              style={styles.input}
              value={kontaktForm.kind}
              onChange={(e) =>
                setKontaktForm({
                  ...kontaktForm,
                  kind: e.target.value as "PERSON" | "COMPANY",
                  firstName: "",
                  lastName: "",
                  companyName: "",
                  salutation: "",
                  title: "",
                  dateOfBirth: "",
                  legalForm: "",
                })
              }
            >
              <option value="PERSON">Privatperson</option>
              <option value="COMPANY">Unternehmen</option>
            </select>
          </div>

          <div style={{ marginTop: 20, marginBottom: 24 }}>
            <h3 style={styles.sectionHeading}>Interessentenrollen *</h3>
            <p style={styles.muted}>Mehrfachauswahl möglich.</p>

            {[
                { value: "BUYER", label: "Käufer" },
                { value: "CAPITAL_INVESTOR", label: "Kapitalanleger" },
                { value: "INVESTOR", label: "Investor" },
            ].map((role) => (
                <label
                key={role.value}
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginTop: 12,
                    cursor: "pointer",
                }}
                >
                <input
                    type="checkbox"
                    checked={roles.includes(role.value)}
                    onChange={(e) => {
                    setRoles((current) =>
                        e.target.checked
                        ? [...current, role.value]
                        : current.filter((item) => item !== role.value)
                    );
                    }}
                />
                {role.label}
                </label>
            ))}
          </div>

          {kontaktForm.kind === "PERSON" ? (
            <div style={styles.formGrid}>
              <div style={styles.field}>
                <label style={styles.fieldLabel}>Anrede</label>
                <select
                  style={styles.input}
                  value={kontaktForm.salutation}
                  onChange={(e) =>
                    setKontaktForm({ ...kontaktForm, salutation: e.target.value })
                  }
                >
                  <option value="">Bitte auswählen</option>
                  <option value="Herr">Herr</option>
                  <option value="Frau">Frau</option>
                  <option value="Divers">Divers</option>
                </select>
              </div>

              <div style={styles.field}>
                <label style={styles.fieldLabel}>Titel</label>
                <input
                  style={styles.input}
                  value={kontaktForm.title}
                  onChange={(e) =>
                    setKontaktForm({ ...kontaktForm, title: e.target.value })
                  }
                  placeholder="z. B. Dr."
                />
              </div>

              <div style={styles.field}>
                <label style={styles.fieldLabel}>Vorname</label>
                <input
                  style={styles.input}
                  value={kontaktForm.firstName}
                  onChange={(e) =>
                    setKontaktForm({ ...kontaktForm, firstName: e.target.value })
                  }
                />
              </div>

              <div style={styles.field}>
                <label style={styles.fieldLabel}>Nachname *</label>
                <input
                  style={styles.input}
                  value={kontaktForm.lastName}
                  onChange={(e) =>
                    setKontaktForm({ ...kontaktForm, lastName: e.target.value })
                  }
                />
              </div>

              <div style={styles.field}>
                <label style={styles.fieldLabel}>Geburtsdatum</label>
                <input
                  type="date"
                  style={styles.input}
                  value={kontaktForm.dateOfBirth}
                  onChange={(e) =>
                    setKontaktForm({ ...kontaktForm, dateOfBirth: e.target.value })
                  }
                />
              </div>
            </div>
          ) : (
            <div style={styles.formGrid}>
              <div style={styles.field}>
                <label style={styles.fieldLabel}>Unternehmensname *</label>
                <input
                  style={styles.input}
                  value={kontaktForm.companyName}
                  onChange={(e) =>
                    setKontaktForm({ ...kontaktForm, companyName: e.target.value })
                  }
                />
              </div>

              <div style={styles.field}>
                <label style={styles.fieldLabel}>Rechtsform</label>
                <input
                  style={styles.input}
                  value={kontaktForm.legalForm}
                  onChange={(e) =>
                    setKontaktForm({ ...kontaktForm, legalForm: e.target.value })
                  }
                  placeholder="z. B. GmbH, GbR, AG"
                />
              </div>
            </div>
          )}

          <div style={{ marginTop: 24 }}>
            <h3 style={styles.sectionHeading}>Kontaktdaten</h3>

            <div style={styles.formGrid}>
              <div style={styles.field}>
                <label style={styles.fieldLabel}>E-Mail-Adresse</label>
                <input
                  type="email"
                  style={styles.input}
                  value={kontaktForm.email}
                  onChange={(e) =>
                    setKontaktForm({ ...kontaktForm, email: e.target.value })
                  }
                  placeholder="name@beispiel.de"
                />
              </div>

              <div style={styles.field}>
                <label style={styles.fieldLabel}>Telefon</label>
                <input
                  type="tel"
                  style={styles.input}
                  value={kontaktForm.phone}
                  onChange={(e) =>
                    setKontaktForm({ ...kontaktForm, phone: e.target.value })
                  }
                  placeholder="+49 ..."
                />
              </div>
            </div>

            <h3 style={styles.sectionHeading}>Anschrift</h3>

            <div style={styles.formGrid}>
              <div style={styles.field}>
                <label style={styles.fieldLabel}>Straße und Hausnummer</label>
                <input
                  style={styles.input}
                  value={kontaktForm.street}
                  onChange={(e) =>
                    setKontaktForm({ ...kontaktForm, street: e.target.value })
                  }
                />
              </div>

              <div style={styles.field}>
                <label style={styles.fieldLabel}>Postleitzahl</label>
                <input
                  style={styles.input}
                  value={kontaktForm.postalCode}
                  onChange={(e) =>
                    setKontaktForm({ ...kontaktForm, postalCode: e.target.value })
                  }
                />
              </div>

              <div style={styles.field}>
                <label style={styles.fieldLabel}>Ort</label>
                <input
                  style={styles.input}
                  value={kontaktForm.city}
                  onChange={(e) =>
                    setKontaktForm({ ...kontaktForm, city: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

            <div style={{ marginTop: 16 }}>
               <div style={styles.field}>
                <label style={styles.fieldLabel}>Interne Notizen</label>
                <textarea
                    style={{ ...styles.input, minHeight: 100, resize: "vertical" }}
                    value={kontaktForm.notes}
                    onChange={(e) =>
                    setKontaktForm({ ...kontaktForm, notes: e.target.value })
                    }
                    placeholder="Zusätzliche Informationen zum Interessenten ..."
                />
               </div>
            </div>

          <div style={{ marginTop: 24 }}>
            {formError && (
                <p style={{ color: "#b42318", marginBottom: 12 }}>
                {formError}
                </p>
            )}

            <div style={styles.formActions}>
                <button
                type="button"
                style={styles.secondaryButton}
                onClick={() => setShowForm(false)}
                >
                Abbrechen
                </button>

                <button
                type="button"
                style={styles.primaryButton}
                disabled={saving}
                onClick={handleSaveClick}
                >
                {saving ? "Wird geprüft ..." : "Interessent speichern"}
                </button>
            </div>
          </div>
          {showDuplicateConfirmation && (
            <div style={{ marginTop: 24, padding: 20, border: "1px solid #f0c36d", borderRadius: 10, background: "#fffaf0" }}>
              <h3 style={styles.sectionHeading}>
                Kontakt möglicherweise bereits vorhanden
              </h3>

              <p style={styles.muted}>
                Wir haben ähnliche Kontakte gefunden. Möchtest du einen davon übernehmen?
              </p>

              {duplicateMatches.map((match) => (
                <div
                  key={match.id}
                  style={{ padding: 14, marginTop: 12, background: "white", border: "1px solid #e2e8f0", borderRadius: 8 }}
                >
                  <strong>
                    {match.kind === "COMPANY"
                      ? match.companyName
                      : `${match.firstName || ""} ${match.lastName || ""}`}
                  </strong>
                  <p style={styles.muted}>
                    {[match.email, match.phone, match.city]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <button
                    type="button"
                    style={styles.primaryButton}
                    disabled={saving}
                    onClick={() => saveInteressent(match.id)}
                    >
                    {saving ? "Wird übernommen ..." : "Vorhandenen Kontakt übernehmen"}
                  </button>
                </div>
              ))}

              <button
                type="button"
                style={{ ...styles.secondaryButton, marginTop: 16 }}
                disabled={saving}
                onClick={async () => {
                    setShowDuplicateConfirmation(false);
                    setDuplicateMatches([]);
                    await saveInteressent();
                }}
                >
                {saving ? "Wird gespeichert ..." : "Keinen dieser Kontakte übernehmen"}
              </button>
            </div>
          )}
        </section>
      )}
      
      <section style={styles.stats}>
        <div style={styles.stat}>
          <span style={styles.muted}>Interessenten gesamt</span>
          <strong style={styles.statValue}>{interessenten.length}</strong>
        </div>

        <div style={styles.stat}>
          <span style={styles.muted}>Aktiv suchend</span>
          <strong style={{ ...styles.statValue, color: "#16a34a" }}>
            {interessenten.filter((item) => item.status === "ACTIVE").length}
          </strong>
        </div>

        <div style={styles.stat}>
          <span style={styles.muted}>Pausiert</span>
          <strong style={{ ...styles.statValue, color: "#d97706" }}>
            {interessenten.filter((item) => item.status === "PAUSED").length}
          </strong>
        </div>
      </section>
            
      <div style={styles.panel}>
        <div style={styles.toolbar}>
            <input
            type="search"
            style={styles.input}
            placeholder="Name, E-Mail, Telefon oder Suchort suchen ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            />
        </div>
      </div>
      
      <section style={styles.panel}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <h2 style={styles.sectionHeading}>Interessentenübersicht</h2>
          <span style={styles.muted}>
            {filteredInteressenten.length} Einträge
          </span>
        </div>

        {loading ? (
          <p style={styles.muted}>Interessenten werden geladen ...</p>
        ) : error ? (
          <p style={{ color: "#b42318" }}>{error}</p>
        ) : filteredInteressenten.length === 0 ? (
          <p style={styles.muted}>Noch keine Interessenten vorhanden.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Interessent</th>
                  <th style={styles.th}>Rollen</th>
                  <th style={styles.th}>Suchorte</th>
                  <th style={styles.th}>Immobilientypen</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Mitarbeiter</th>
                </tr>
              </thead>
              <tbody>
                {filteredInteressenten.map((item) => {
                  const contact = item.contact;
                  const name =
                    contact.kind === "COMPANY"
                      ? contact.companyName || "Unternehmen"
                      : `${contact.firstName || ""} ${contact.lastName || ""}`.trim();

                  return (
                    <tr key={item.id}>
                      <td style={styles.td}>
                        {item.roles?.map((role) =>
                            role === "BUYER"
                            ? "Käufer"
                            : role === "CAPITAL_INVESTOR"
                                ? "Kapitalanleger"
                                : role === "INVESTOR"
                                ? "Investor"
                                : role
                        ).join(", ") || "–"}
                      </td>
                      <td style={styles.td}>
                        <strong>{name}</strong>
                        <p style={styles.muted}>
                          {contact.email || contact.phone || "Keine Kontaktdaten"}
                        </p>
                      </td>
                      <td style={styles.td}>
                        {item.locations.map((location) => location.city).join(", ") || "–"}
                      </td>
                      <td style={styles.td}>
                        {item.propertyTypes.join(", ") || "–"}
                      </td>
                      <td style={styles.td}>
                        {item.status === "ACTIVE"
                          ? "Aktiv"
                          : item.status === "PAUSED"
                            ? "Pausiert"
                            : "Abgeschlossen"}
                      </td>
                      <td style={styles.td}>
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
      </section>
    </main>
  );
}

const styles: Record<string, CSSProperties> = {
  page: {
    minHeight: "100vh",
    padding: "40px 5%",
    background: "#f5f7fa",
    color: "#172b4d",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 20,
    flexWrap: "wrap",
    marginBottom: 30,
  },
  eyebrow: {
    color: "#64748b",
    fontSize: 12,
    letterSpacing: 2,
  },
  heading: {
    fontSize: 32,
    margin: "8px 0",
  },
  subtitle: {
    color: "#64748b",
    margin: 0,
  },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: 16,
    marginBottom: 24,
  },
  stat: {
    background: "white",
    padding: 20,
    borderRadius: 12,
    display: "flex",
    flexDirection: "column",
    gap: 12,
    border: "1px solid #e2e8f0",
  },
  statValue: {
    fontSize: 28,
  },
  muted: {
    color: "#64748b",
    fontSize: 13,
  },
  panel: {
    background: "white",
    padding: 22,
    borderRadius: 12,
    border: "1px solid #e2e8f0",
  },
  toolbar: {
    display: "flex",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: 7,
    fontSize: 14,
    background: "white",
    color: "#172b4d",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: 760,
  },
  th: {
    textAlign: "left",
    padding: 13,
    color: "#64748b",
    fontSize: 12,
    borderBottom: "1px solid #e2e8f0",
  },
  td: {
    textAlign: "left",
    padding: 14,
    borderBottom: "1px solid #edf0f4",
    fontSize: 14,
    verticalAlign: "top",
  },
  tag: {
    background: "#eaf1fb",
    color: "#24518a",
    borderRadius: 20,
    padding: "5px 9px",
    fontSize: 12,
  },
  primaryButton: {
    background: "#173f70",
    color: "white",
    border: 0,
    padding: "12px 18px",
    borderRadius: 7,
    cursor: "pointer",
    fontWeight: 600,
  },
  secondaryButton: {
    background: "#e5e7eb",
    color: "#1f2937",
    border: "1px solid #cbd5e1",
    padding: "11px 16px",
    borderRadius: 7,
    cursor: "pointer",
  },
  form: {
    background: "white",
    padding: 24,
    borderRadius: 12,
    border: "1px solid #dbe3ed",
    marginBottom: 24,
  },
  sectionHeading: {
    marginTop: 0,
    fontSize: 20,
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 16,
    marginBottom: 16,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 7,
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: 600,
    color: "#475569",
  },
  formActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 18,
  },
  footerNote: {
    color: "#64748b",
    fontSize: 12,
    marginBottom: 0,
  },
  error: {
    background: "#fff1f0",
    color: "#b42318",
    border: "1px solid #fecdca",
    borderRadius: 8,
    padding: 14,
    marginBottom: 20,
  },
};
