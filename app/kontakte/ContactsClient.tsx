"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode, CSSProperties } from "react";

type ContactType =
  | "Käufer"
  | "Verkäufer"
  | "Vermieter"
  | "Mieter"
  | "Sonstige";

type Contact = {
  id: string;
  kind: "PERSON" | "COMPANY";
  firstName: string;
  lastName: string;
  companyName: string;
  legalForm: string;
  salutation: string;
  title: string;
  dateOfBirth: string | null;
  type: ContactType;
  email: string;
  phone: string;
  street: string;
  postalCode: string;
  city: string;
  employee: string;
  notes: string;
  companyContacts: {
    id: string;
    position: string | null;
    contactPerson: {
      id: string;
      salutation: string | null;
      title: string | null;
      firstName: string | null;
      lastName: string | null;
    };
  }[];
};

const employees = [
  "Nicht zugewiesen",
  "Geschäftsführung",
  "Mitarbeiter 1",
  "Mitarbeiter 2",
];

const emptyForm = {
  kind: "PERSON" as "PERSON" | "COMPANY",
  firstName: "",
  lastName: "",
  companyName: "",
  legalForm: "",
  salutation: "",
  title: "",
  dateOfBirth: "",
  type: "Käufer" as ContactType,
  email: "",
  phone: "",
  street: "",
  postalCode: "",
  city: "",
  employee: "Nicht zugewiesen",
  notes: "",
};

export default function ContactClient() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Alle");
  const [showForm, setShowForm] = useState(false);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [assignForm, setAssignForm] = useState({
    companyId: "",
    contactPersonId: "",
    position: "",
    const [companyContactDrafts, setCompanyContactDrafts] = useState([
  {
    firstName: "",
    lastName: "",
    position: "",
    contactPersonId: "",
  },
]);
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadContacts() {
      try {
        const response = await fetch("/api/kontakte");
        if (!response.ok) {
          throw new Error("Kontakte konnten nicht geladen werden.");
        }

        const data = await response.json();
        setContacts(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Ein Fehler ist aufgetreten."
        );
      } finally {
        setLoading(false);
      }
    }

    loadContacts();
  }, []);

  const types: ContactType[] = [
    "Käufer",
    "Verkäufer",
    "Vermieter",
    "Mieter",
    "Sonstige",
  ];
  
  const filteredContacts = useMemo(() => {
    return contacts.filter((contact) => {
      const text = [
        contact.firstName,
        contact.lastName,
        contact.companyName,
        contact.legalForm,
        contact.email,
        contact.phone,
        contact.street,
        contact.postalCode,
        contact.city,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = text.includes(search.toLowerCase());
      const matchesFilter =
        filter === "Alle" || contact.type === filter;

      return matchesSearch && matchesFilter;
    });
  }, [contacts, search, filter]);
  
async function addContact(
  event: FormEvent<HTMLFormElement>
) {
  event.preventDefault();
  setSaving(true);
  setError("");

  try {
    const response = await fetch("/api/kontakte", {
      method: editingContactId ? "PATCH" : "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...form,
        ...(editingContactId ? { id: editingContactId } : {}),
        ...(form.kind === "COMPANY"
          ? {
              companyContacts: companyContactDrafts
                .filter(
                  (person) =>
                    person.firstName.trim() &&
                    person.lastName.trim()
                )
                .map((person) => ({
                  firstName: person.firstName.trim(),
                  lastName: person.lastName.trim(),
                  position: person.position.trim(),
                })),
            }
          : {}),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Kontakt konnte nicht gespeichert werden."
      );
    }

    setContacts((current) =>
      editingContactId
        ? current.map((contact) =>
            contact.id === editingContactId ? data : contact
          )
        : [data, ...current]
    );

    setForm(emptyForm);
    setCompanyContactDrafts([
      {
        firstName: "",
        lastName: "",
        position: "",
        contactPersonId: "",
      },
    ]);
    setEditingContactId(null);
    setShowForm(false);
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Kontakt konnte nicht gespeichert werden."
    );
  } finally {
    setSaving(false);
  }
}

  async function assignCompanyContact(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/kontakte", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "ADD_COMPANY_CONTACT",
          ...assignForm,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Ansprechpartner konnte nicht zugeordnet werden."
        );
      }

      setContacts((current) =>
        current.map((contact) =>
          contact.id === assignForm.companyId
            ? {
                ...contact,
                companyContacts: [...contact.companyContacts, data],
              }
            : contact
        )
      );

      setAssignForm({
        companyId: "",
        contactPersonId: "",
        position: "",
      });

      setShowAssignForm(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ansprechpartner konnte nicht zugeordnet werden."
      );
    } finally {
      setSaving(false);
    }
  }

  function startEdit(contact: Contact) {
  setError("");

  setForm({
    kind: contact.kind,
    firstName: contact.firstName || "",
    lastName: contact.lastName || "",
    companyName: contact.companyName || "",
    legalForm: contact.legalForm || "",
    salutation: contact.salutation || "",
    title: contact.title || "",
    dateOfBirth: contact.dateOfBirth
      ? contact.dateOfBirth.slice(0, 10)
      : "",
    type: contact.type,
    email: contact.email || "",
    phone: contact.phone || "",
    street: contact.street || "",
    postalCode: contact.postalCode || "",
    city: contact.city || "",
    employee: contact.employee || "Nicht zugewiesen",
    notes: contact.notes || "",
  });

  setCompanyContactDrafts(
    contact.kind === "COMPANY" && contact.companyContacts.length > 0
      ? contact.companyContacts.map((link) => ({
          firstName: link.contactPerson.firstName || "",
          lastName: link.contactPerson.lastName || "",
          position: link.position || "",
          contactPersonId: link.contactPerson.id,
        }))
      : [
          {
            firstName: "",
            lastName: "",
            position: "",
            contactPersonId: "",
          },
        ]
  );

  setEditingContactId(contact.id);
  setShowAssignForm(false);
  setShowForm(true);
}

async function deleteContact(contact: Contact) {
  const name =
    contact.kind === "COMPANY"
      ? contact.companyName
      : `${contact.firstName} ${contact.lastName}`;

  if (!window.confirm(`Möchtest du "${name}" wirklich löschen?`)) {
    return;
  }

  setError("");

  try {
    const response = await fetch(
      `/api/kontakte?id=${encodeURIComponent(contact.id)}`,
      {
        method: "DELETE",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Kontakt konnte nicht gelöscht werden."
      );
    }

    setContacts((current) =>
      current.filter((item) => item.id !== contact.id)
    );
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Kontakt konnte nicht gelöscht werden."
    );
  }
}

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <button
            type="button"
            onClick={() => {
              if (showForm) {
                setShowForm(false);
                setEditingContactId(null);
                setForm(emptyForm);
                setError("");
              } else {
                window.location.href = "/";
              }
            }}
            style={styles.secondaryButton}
          >
            ← Zurück
          </button>
          <p style={{ ...styles.eyebrow, color: "#2563eb" }}>
            ImmoFinaPro
          </p>
          <h1 style={styles.heading}>Kontakte</h1>
          <p style={styles.subtitle}>
            Kunden, Interessenten und Geschäftspartner verwalten.
          </p>
        </div>
         
        {!showForm && !showAssignForm && (
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => {
                setError("");
                setShowAssignForm(false);
                setShowForm(true);
              }}
              style={styles.primaryButton}
            >
              + Kontakt anlegen
            </button>
          </div>
        )}
      </header>

      <section style={styles.stats}>
        <Stat label="Kontakte gesamt" value={contacts.length} />
        <Stat
          label="Käufer"
          value={contacts.filter((c) => c.type === "Käufer").length}
        />
        <Stat
          label="Verkäufer"
          value={contacts.filter((c) => c.type === "Verkäufer").length}
        />
        <Stat
          label="Nicht zugewiesen"
          value={
            contacts.filter(
              (c) => c.employee === "Nicht zugewiesen"
            ).length
          }
        />
      </section>

      {error && (
        <div style={styles.error}>
          {error}
        </div>
      )}
  
      {showAssignForm && (
        <form
          onSubmit={assignCompanyContact}
          style={styles.form}
        >
          <h2 style={styles.sectionHeading}>
            Ansprechpartner zuordnen
          </h2>

          <div style={styles.formGrid}>
            <Field label="Unternehmen">
              <select
                required
                value={assignForm.companyId}
                onChange={(e) =>
                  setAssignForm({
                    ...assignForm,
                    companyId: e.target.value,
                  })
                }
                style={styles.input}
              >
                <option value="">Unternehmen auswählen</option>
                {contacts
                  .filter((contact) => contact.kind === "COMPANY")
                  .map((contact) => (
                    <option key={contact.id} value={contact.id}>
                      {contact.companyName}
                    </option>
                  ))}
              </select>
            </Field>

            <Field label="Ansprechpartner">
              <select
                required
                value={assignForm.contactPersonId}
                onChange={(e) =>
                  setAssignForm({
                    ...assignForm,
                    contactPersonId: e.target.value,
                  })
                }
                style={styles.input}
              >
                <option value="">Privatperson auswählen</option>
                {contacts
                  .filter((contact) => contact.kind === "PERSON")
                  .map((contact) => (
                    <option key={contact.id} value={contact.id}>
                      {[
                        contact.salutation,
                        contact.title,
                        contact.firstName,
                        contact.lastName,
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    </option>
                  ))}
              </select>
            </Field>

            <Field label="Funktion im Unternehmen">
              <input
                value={assignForm.position}
                onChange={(e) =>
                  setAssignForm({
                    ...assignForm,
                    position: e.target.value,
                  })
                }
                placeholder="z. B. Geschäftsführer, Buchhaltung"
                style={styles.input}
              />
            </Field>
          </div>

          <div style={styles.formActions}>
            <button
              type="button"
              style={styles.secondaryButton}
              onClick={() => {
                setShowAssignForm(false);
                setError("");
              }}
            >
              Abbrechen
            </button>

            <button
              type="submit"
              style={styles.primaryButton}
              disabled={saving}
            >
              {saving
                ? "Wird zugeordnet ..."
                : "Ansprechpartner zuordnen"}
            </button>
          </div>
        </form>
      )}

  {showForm && (
    <form onSubmit={addContact} style={styles.form}>
      <h2 style={styles.sectionHeading}>
        {editingContactId ? "Kontakt bearbeiten" : "Neuen Kontakt anlegen"}
      </h2>

      <div style={styles.formGrid}>
        <Field label="Datensatzart">
          <select
            value={form.kind}
            onChange={(e) =>
              setForm({
                ...form,
                kind: e.target.value as "PERSON" | "COMPANY",
              })
            }
            style={styles.input}
          >
            <option value="PERSON">Privatperson</option>
            <option value="COMPANY">Unternehmen</option>
          </select>
        </Field>

        {form.kind === "PERSON" ? (
          <>
            <Field label="Anrede">
              <select
                value={form.salutation}
                onChange={(e) =>
                  setForm({ ...form, salutation: e.target.value })
                }
                style={styles.input}
              >
                <option value="">Bitte auswählen</option>
                <option value="Herr">Herr</option>
                <option value="Frau">Frau</option>
                <option value="Divers">Divers</option>
              </select>
            </Field>

            <Field label="Titel">
              <input
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                style={styles.input}
              />
            </Field>

            <Field label="Vorname">
              <input
                required
                value={form.firstName}
                onChange={(e) =>
                  setForm({ ...form, firstName: e.target.value })
                }
                style={styles.input}
              />
            </Field>

            <Field label="Nachname">
              <input
                required
                value={form.lastName}
                onChange={(e) =>
                  setForm({ ...form, lastName: e.target.value })
                }
                style={styles.input}
              />
            </Field>

            <Field label="Geburtsdatum">
              <input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) =>
                  setForm({ ...form, dateOfBirth: e.target.value })
                }
                style={styles.input}
              />
            </Field>
          </>
        ) : (
          <>
            <Field label="Unternehmensname">
              <input
                required
                value={form.companyName}
                onChange={(e) =>
                  setForm({ ...form, companyName: e.target.value })
                }
                style={styles.input}
              />
            </Field>

            <Field label="Rechtsform">
              <input
                placeholder="z. B. GmbH, GbR, AG"
                value={form.legalForm}
                onChange={(e) =>
                  setForm({ ...form, legalForm: e.target.value })
                }
                style={styles.input}
              />
            </Field>
            <div style={{ gridColumn: "1 / -1" }}>
              <h3 style={{ marginBottom: 12 }}>
                Ansprechpartner im Unternehmen
              </h3>

              {companyContactDrafts.map((person, index) => (
                <div
                  key={index}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                    gap: 12,
                    marginBottom: 14,
                    padding: 14,
                    border: "1px solid #e2e8f0",
                    borderRadius: 8,
                  }}
                >
                  <Field label="Vorname">
                    <input
                      value={person.firstName}
                      onChange={(e) =>
                        setCompanyContactDrafts((current) =>
                          current.map((item, i) =>
                            i === index
                              ? { ...item, firstName: e.target.value }
                              : item
                          )
                        )
                      }
                      style={styles.input}
                    />
                  </Field>

                  <Field label="Nachname">
                    <input
                      value={person.lastName}
                      onChange={(e) =>
                        setCompanyContactDrafts((current) =>
                          current.map((item, i) =>
                            i === index
                              ? { ...item, lastName: e.target.value }
                              : item
                          )
                        )
                      }
                      style={styles.input}
                    />
                  </Field>

                  <Field label="Position im Unternehmen">
                    <input
                      value={person.position}
                      placeholder="z. B. Geschäftsführer"
                      onChange={(e) =>
                        setCompanyContactDrafts((current) =>
                          current.map((item, i) =>
                            i === index
                              ? { ...item, position: e.target.value }
                              : item
                          )
                        )
                      }
                      style={styles.input}
                    />
                  </Field>

                  {index > 0 && (
                    <button
                      type="button"
                      style={styles.secondaryButton}
                      onClick={() =>
                        setCompanyContactDrafts((current) =>
                          current.filter((_, i) => i !== index)
                        )
                      }
                    >
                      Ansprechpartner entfernen
                    </button>
                  )}
                </div>
              ))}

              <button
                type="button"
                style={styles.secondaryButton}
                onClick={() =>
                  setCompanyContactDrafts((current) => [
                    ...current,
                    {
                      firstName: "",
                      lastName: "",
                      position: "",
                      contactPersonId: "",
                    },
                  ])
                }
              >
                + Weiteren Ansprechpartner hinzufügen
              </button>
            </div>
          </>
        )}

        <Field label="Kontaktart">
          <select
            value={form.type}
            onChange={(e) =>
              setForm({
                ...form,
                type: e.target.value as ContactType,
              })
            }
            style={styles.input}
          >
            {types.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </Field>

        <Field label="E-Mail">
          <input
            type="email"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            style={styles.input}
          />
        </Field>

        <Field label="Telefon">
          <input
            value={form.phone}
            onChange={(e) =>
              setForm({ ...form, phone: e.target.value })
            }
            style={styles.input}
          />
        </Field>

        <Field label="Straße und Hausnummer">
          <input
            value={form.street}
            onChange={(e) =>
              setForm({ ...form, street: e.target.value })
            }
            style={styles.input}
          />
        </Field>

        <Field label="Postleitzahl">
          <input
            value={form.postalCode}
            onChange={(e) =>
              setForm({ ...form, postalCode: e.target.value })
            }
            style={styles.input}
          />
        </Field>

        <Field label="Ort">
          <input
            value={form.city}
            onChange={(e) =>
              setForm({ ...form, city: e.target.value })
            }
            style={styles.input}
          />
        </Field>

        <Field label="Zuständiger Mitarbeiter">
          <select
            value={form.employee}
            onChange={(e) =>
              setForm({ ...form, employee: e.target.value })
            }
            style={styles.input}
          >
            {employees.map((employee) => (
              <option key={employee}>{employee}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Notizen">
        <textarea
          value={form.notes}
          onChange={(e) =>
            setForm({ ...form, notes: e.target.value })
          }
          style={{
            ...styles.input,
            minHeight: 85,
            resize: "vertical",
          }}
        />
      </Field>

      <div style={styles.formActions}>
        <button
          type="button"
          style={styles.secondaryButton}
          onClick={() => {
            setShowForm(false);
            setEditingContactId(null);
            setForm(emptyForm);
            setCompanyContactDrafts([
              {
                firstName: "",
                lastName: "",
                position: "",
                contactPersonId: "",
              },
            ]);
            setError("");
          }}
        >
          Abbrechen
        </button>

        <button
          type="submit"
          style={styles.primaryButton}
          disabled={saving}
        >
          {saving
            ? "Wird gespeichert ..."
            : editingContactId
              ? "Änderungen speichern"
              : "Kontakt speichern"}
        </button>
      </div>
    </form>
  )}

      <section style={styles.panel}>
        <div style={styles.toolbar}>
          <input
            placeholder="Name, E-Mail oder Telefonnummer suchen ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ ...styles.input, maxWidth: 390 }}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{ ...styles.input, maxWidth: 190 }}
          >
            <option>Alle</option>
            {types.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <p style={styles.footerNote}>
            Kontakte werden geladen ...
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
      
            <thead>
              <tr>
                <th style={styles.th}>Kontakt</th>
                <th style={styles.th}>Kontaktart</th>
                <th style={styles.th}>E-Mail / Telefon</th>
                <th style={styles.th}>Ansprechpartner</th>
                <th style={styles.th}>Zuständig</th>
                <th style={styles.th}>Notizen</th>
                <th style={styles.th}>Aktionen</th>
              </tr>
            </thead>

              <tbody>
                {filteredContacts.map((contact) => (
                  <tr key={contact.id}>
                    <td style={styles.td}>
                      <strong>
                        {contact.kind === "COMPANY"
                          ? contact.companyName
                          : `${contact.salutation ? contact.salutation + " " : ""}${contact.title ? contact.title + " " : ""}${contact.firstName} ${contact.lastName}`}
                      </strong>
                    </td>

                    <td style={styles.td}>
                      <span style={styles.tag}>
                        {contact.kind === "COMPANY" ? "Unternehmen" : "Privatperson"}
                      </span>
                      <div style={styles.muted}>
                        {contact.type}
                      </div>
                    </td>

                    <td style={styles.td}>
                      <div>{contact.email || "–"}</div>
                      <small style={styles.muted}>
                        {contact.phone || "–"}
                      </small>
                    </td>

                    <td style={styles.td}>
                      {contact.kind === "COMPANY" ? (
                        contact.companyContacts.length > 0 ? (
                          contact.companyContacts.map((link) => (
                            <div key={link.id} style={{ marginBottom: 6 }}>
                              <strong>
                                {link.contactPerson.salutation
                                  ? link.contactPerson.salutation + " "
                                  : ""}
                                {link.contactPerson.title
                                  ? link.contactPerson.title + " "
                                  : ""}
                                {link.contactPerson.firstName}{" "}
                                {link.contactPerson.lastName}
                              </strong>
                              <div style={styles.muted}>
                                {link.position || "Ansprechpartner"}
                              </div>
                            </div>
                          ))
                        ) : (
                          <span style={styles.muted}>
                            Keine Ansprechpartner zugeordnet
                          </span>
                        )
                      ) : (
                        "–"
                      )}
                    </td>

                    <td style={styles.td}>
                      {contact.employee}
                    </td>

                    <td style={styles.td}>
                      {contact.notes || "–"}
                    </td>
                  
                    <td style={styles.td}>
                      <button
                        type="button"
                        style={styles.secondaryButton}
                        onClick={() => startEdit(contact)}
                      >
                        Bearbeiten
                      </button>
                      <button
                        type="button"
                        style={styles.secondaryButton}
                        onClick={() => deleteContact(contact)}
                      >
                        Löschen
                      </button>                   
                    </td>
                  </tr>
                ))}

                {filteredContacts.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      style={{
                        ...styles.td,
                        textAlign: "center",
                        padding: 30,
                      }}
                    >
                      {search || filter !== "Alle"
                        ? "Keine Kontakte gefunden."
                        : "Noch keine Kontakte vorhanden."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <p style={styles.footerNote}>
          {filteredContacts.length} von {contacts.length} Kontakten angezeigt
        </p>
      </section>
    </main>
  );
}

function Stat({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div style={styles.stat}>
      <span style={styles.muted}>{label}</span>
      <strong style={styles.statValue}>{value}</strong>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label style={styles.field}>
      <span style={styles.fieldLabel}>{label}</span>
      {children}
    </label>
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
