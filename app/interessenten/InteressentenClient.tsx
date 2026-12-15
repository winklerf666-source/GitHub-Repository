"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";

type Interessent = {
  id: string;
  status: string;
  financingChecked: string;
  financingInquiryWanted: boolean;
  roles: string[];
  contact: {
    id: string;
    kind: "PERSON" | "COMPANY";
    salutation: string | null;
    title: string | null;
    firstName: string | null;
    lastName: string | null;
    dateOfBirth: string | null;
    companyName: string | null;
    legalForm: string | null;
    email: string | null;
    phone: string | null;
    street: string | null;
    postalCode: string | null;
    city: string | null;
    notes: string | null;
  };
  locations: { id: string; city: string; radiusKm: number | null }[];
  propertyTypes: string[];
   criteria: {
    propertyType: string;
    minPrice: string | null;
    maxPrice: string | null;
    minLivingArea: string | null;
    maxLivingArea: string | null;
    minRooms: string | null;
    maxRooms: string | null;
    locationType: string | null;
    kindergarten: string;
    daycare: string;
    primarySchool: string;
    secondarySchools: string;
    garage: string;
    parkingSpace: string;
    balcony: string;
    terrace: string;
    barrierFree: string;
    publicTransport: string;
    convenientTraffic: string;
    garden: string;
    playground: string;
    leisureActivities: string;
    doctors: string;
    pharmacies: string;
    dailyNeeds: string;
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
  const [activities, setActivities] = useState<any[]>([]);
  const [activityLoading, setActivityLoading] = useState(false);

  const [activityType, setActivityType] = useState("Telefonat");
  const [activitySubject, setActivitySubject] = useState("");
  const [activityNotes, setActivityNotes] = useState("");
  const [activityDate, setActivityDate] = useState(
    new Date().toISOString().slice(0, 16)
  );

  const [kontaktForm, setKontaktForm] = useState<KontaktForm>(emptyKontaktForm);
  const [roles, setRoles] = useState<string[]>([]);
  const [propertyTypes, setPropertyTypes] = useState<string[]>([]);
  const [searchCriteria, setSearchCriteria] = useState<
  Record<string, {
    minPrice: string;
    maxPrice: string;
    minLivingArea: string;
    maxLivingArea: string;
    minRooms: string;
    maxRooms: string;
    locationType: string;
    kindergarten: string;
    daycare: string;
    primarySchool: string;
    secondarySchools: string;
    garage: string;
    parkingSpace: string;
    balcony: string;
    terrace: string;
    barrierFree: string;
    publicTransport: string;
    convenientTraffic: string;
    garden: string;
    playground: string;
    leisureActivities: string;
    doctors: string;
    pharmacies: string;
    dailyNeeds: string;
  }>
>({});
  const [searchCity, setSearchCity] = useState("");
  const [searchCities, setSearchCities] = useState<string[]>([]);
  const [searchRadius, setSearchRadius] = useState("");
  const [financingChecked, setFinancingChecked] = useState("");
  const [financingInquiryWanted, setFinancingInquiryWanted] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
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
    setPropertyTypes([]);
    setSearchCriteria({});
    setSearchCity("");
    setSearchCities([]);
    setSearchRadius("");
    setFormError("");
    setDuplicateMatches([]);
    setShowDuplicateConfirmation(false);
    setShowForm(true);
  }

  async function loadActivities(contactId: string) {
    setActivityLoading(true);

    try {
      const response = await fetch(
        `/api/interessenten/aktivitaeten?contactId=${contactId}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Aktivitäten konnten nicht geladen werden.");
      }

      setActivities(data);
    } catch (error) {
      console.error("Aktivitätshistorie:", error);
      setActivities([]);
    } finally {
      setActivityLoading(false);
    }
  }

  async function saveActivity() {
    if (!editingId || !kontaktForm) return;

    const currentInteressent = interessenten.find(
      (item) => item.id === editingId
    );

    if (!currentInteressent) return;

    if (!activityType.trim()) return;

    try {
      const response = await fetch("/api/interessenten/aktivitaeten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactId: currentInteressent.contact.id,
          activityType,
          subject: activitySubject,
          notes: activityNotes,
          activityDate: new Date(activityDate).toISOString(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Aktivität konnte nicht gespeichert werden.");
      }

      setActivities((current) => [data, ...current]);
      setActivitySubject("");
      setActivityNotes("");
      setActivityType("Telefonat");
      setActivityDate(new Date().toISOString().slice(0, 16));
    } catch (error) {
      console.error("Aktivität speichern:", error);
      setFormError("Aktivität konnte nicht gespeichert werden.");
    }
  }

  function startEditInteressent(item: Interessent) {
    setFormError("");
    setEditingId(item.id);
    loadActivities(item.contact.id);

    setKontaktForm({
      kind: item.contact.kind,
      salutation: item.contact.salutation || "",
      title: item.contact.title || "",
      firstName: item.contact.firstName || "",
      lastName: item.contact.lastName || "",
      dateOfBirth: item.contact.dateOfBirth
        ? item.contact.dateOfBirth.slice(0, 10)
        : "",
      companyName: item.contact.companyName || "",
      legalForm: item.contact.legalForm || "",
      email: item.contact.email || "",
      phone: item.contact.phone || "",
      street: item.contact.street || "",
      postalCode: item.contact.postalCode || "",
      city: item.contact.city || "",
      notes: item.contact.notes || "",
    });

    setRoles(item.roles || []);
    setPropertyTypes(item.propertyTypes || []);
    setFinancingChecked(item.financingChecked || "PENDING");
    setFinancingInquiryWanted(
      item.financingInquiryWanted ? "YES" : "NO"
   );
    setSearchCriteria(
      Object.fromEntries(
        item.criteria.map((criterion) => [
         criterion.propertyType,
         {
          minPrice: criterion.minPrice || "",
          maxPrice: criterion.maxPrice || "",
          minLivingArea: criterion.minLivingArea || "",
          maxLivingArea: criterion.maxLivingArea || "",
          minRooms: criterion.minRooms || "",
          maxRooms: criterion.maxRooms || "",
          locationType: criterion.locationType || "",
          kindergarten: criterion.kindergarten || "ANY",
          daycare: criterion.daycare || "ANY",
          primarySchool: criterion.primarySchool || "ANY",
          secondarySchools: criterion.secondarySchools || "ANY",
          garage: criterion.garage || "ANY",
          parkingSpace: criterion.parkingSpace || "ANY",
          balcony: criterion.balcony || "ANY",
          terrace: criterion.terrace || "ANY",
          barrierFree: criterion.barrierFree || "ANY",
          publicTransport: criterion.publicTransport || "ANY",
          convenientTraffic: criterion.convenientTraffic || "ANY",
          garden: criterion.garden || "ANY",
          playground: criterion.playground || "ANY",
          leisureActivities: criterion.leisureActivities || "ANY",
          doctors: criterion.doctors || "ANY",
          pharmacies: criterion.pharmacies || "ANY",
          dailyNeeds: criterion.dailyNeeds || "ANY",
         },
        ])
      )
    );

    setSearchCities(item.locations.map((location) => location.city));
    setSearchRadius(
      item.locations[0]?.radiusKm?.toString() || ""
    );

    setShowForm(true);
  }

  async function deleteInteressent(item: Interessent) {
  const name =
    item.contact.kind === "COMPANY"
      ? item.contact.companyName
      : `${item.contact.firstName || ""} ${item.contact.lastName || ""}`;

  if (!window.confirm(`Möchtest du "${name}" wirklich aus der Interessentenverwaltung entfernen?`)) {
    return;
  }

  setFormError("");

  try {
    const response = await fetch(
      `/api/interessenten?id=${encodeURIComponent(item.id)}`,
      { method: "DELETE" }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Interessent konnte nicht gelöscht werden.");
    }

    setInteressenten((current) =>
      current.filter((entry) => entry.id !== item.id)
    );
  } catch (err) {
    setFormError(
      err instanceof Error
        ? err.message
        : "Interessent konnte nicht gelöscht werden."
    );
  }
}

  function updateSearchCriteria(
    propertyType: string,
    field: string,
    value: string
  ) {
    setSearchCriteria((current) => ({
      ...current,
      [propertyType]: {
        minPrice: "",
        maxPrice: "",
        minLivingArea: "",
        maxLivingArea: "",
        minRooms: "",
        maxRooms: "",
        locationType: "",
        kindergarten: "ANY",
        daycare: "ANY",
        primarySchool: "ANY",
        secondarySchools: "ANY",
        garage: "ANY",
        parkingSpace: "ANY",
        balcony: "ANY",
        terrace: "ANY",
        barrierFree: "ANY",
        publicTransport: "ANY",
        convenientTraffic: "ANY",
        garden: "ANY",
        playground: "ANY",
        leisureActivities: "ANY",
        doctors: "ANY",
        pharmacies: "ANY",
        dailyNeeds: "ANY",
        ...current[propertyType],
        [field]: value,
      },
    }));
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
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            ...kontaktForm,
            ...(editingId ? { id: editingId } : {}),
            roles,
            propertyTypes,
            searchCities,
            searchCriteria,
            searchRadius,
            financingChecked,
            financingInquiryWanted,
            contactId: contactId || undefined,
        }),
        });

        const data = await response.json();

        if (!response.ok) {
        throw new Error(data.error || "Interessent konnte nicht gespeichert werden.");
        }

        setInteressenten((current) =>
          editingId
           ? current.map((item) => item.id === editingId ? data : item)
           : [data, ...current]
        );
        setShowForm(false);
        setKontaktForm(emptyKontaktForm);
        setEditingId(null);
        setFinancingChecked("");
        setFinancingInquiryWanted("");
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

      if (editingId) {
        await saveInteressent();
        return;
      }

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
            setEditingId(null);
            setFinancingChecked("");
            setFinancingInquiryWanted("");
            setDuplicateMatches([]);
            setShowDuplicateConfirmation(false);
            } else {
            window.location.href = "/";
            }
        }}
        className="rounded-lg border border-gray-300 bg-gray-200 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-300"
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

          <div style={{ marginTop: 24, marginBottom: 24 }}>
            <h3 style={styles.sectionHeading}>Gesuchte Immobilienarten *</h3>
            <p style={styles.muted}>Mehrfachauswahl möglich.</p>

            {[
                { value: "APARTMENT", label: "Wohnung" },
                { value: "HOUSE", label: "Haus" },
                { value: "MIXED_USE", label: "Gemischt genutzte Immobilie" },
                { value: "COMMERCIAL", label: "Gewerbeimmobilie" },
                { value: "AGRICULTURAL", label: "Landwirtschaftliche Immobilie" },
                { value: "LAND", label: "Grundstück" },
                { value: "OTHER", label: "Sonstige" },
            ].map((type) => (
                <label
                key={type.value}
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
                    checked={propertyTypes.includes(type.value)}
                    onChange={(e) => {
                    setPropertyTypes((current) =>
                        e.target.checked
                        ? [...current, type.value]
                        : current.filter((item) => item !== type.value)
                    );
                    }}
                />
                {type.label}
                </label>
            ))}
          </div>

          <div style={{ marginTop: 24, marginBottom: 24 }}>
            <h3 style={styles.sectionHeading}>Gesuchte Orte</h3>
            <p style={styles.muted}>Mehrere Orte können hinzugefügt werden.</p>

            <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                <input
                style={styles.input}
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                placeholder="Stadt oder Region eingeben"
                />
                <button
                type="button"
                style={styles.secondaryButton}
                onClick={() => {
                    const city = searchCity.trim();
                    if (city && !searchCities.includes(city)) {
                    setSearchCities((current) => [...current, city]);
                    setSearchCity("");
                    }
                }}
                >
                Hinzufügen
                </button>
            </div>

            {searchCities.map((city) => (
                <div
                key={city}
                style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}
                >
                <span>{city}</span>
                <button
                    type="button"
                    style={styles.secondaryButton}
                    onClick={() =>
                    setSearchCities((current) => current.filter((item) => item !== city))
                    }
                >
                    Entfernen
                </button>
                </div>
            ))}

            <div style={{ ...styles.field, marginTop: 16 }}>
                <label style={styles.fieldLabel}>Suchradius (Kilometer)</label>
                <input
                type="number"
                min="0"
                style={styles.input}
                value={searchRadius}
                onChange={(e) => setSearchRadius(e.target.value)}
                placeholder="z. B. 20"
                />
            </div>
          </div>

<div style={{ marginTop: 24, marginBottom: 24 }}>
  <h3 style={styles.sectionHeading}>Finanzierung</h3>

  <div style={styles.formGrid}>
    <div style={styles.field}>
      <label style={styles.fieldLabel}>Finanzierung geprüft</label>
      <select
        style={styles.input}
        value={financingChecked}
        onChange={(e) => setFinancingChecked(e.target.value)}
      >
        <option value="">Bitte auswählen</option>
        <option value="YES">Ja</option>
        <option value="NO">Nein</option>
        <option value="PENDING">In Klärung</option>
      </select>
    </div>

    <div style={styles.field}>
      <label style={styles.fieldLabel}>Finanzierungsberatung gewünscht</label>
      <select
        style={styles.input}
        value={financingInquiryWanted}
        onChange={(e) => setFinancingInquiryWanted(e.target.value)}
      >
        <option value="">Bitte auswählen</option>
        <option value="YES">Ja</option>
        <option value="NO">Nein</option>
      </select>
    </div>
  </div>
</div>

                        {propertyTypes.length > 0 && (
  <div style={{ marginTop: 28, marginBottom: 28 }}>
    <h3 style={styles.sectionHeading}>Suchkriterien je Immobilienart</h3>
    <p style={styles.muted}>
      Die Wünsche können für jede Immobilienart unterschiedlich festgelegt werden.
    </p>

    {propertyTypes.map((type) => {
      const labels: Record<string, string> = {
        APARTMENT: "Wohnung",
        HOUSE: "Haus",
        MIXED_USE: "Gemischt genutzte Immobilie",
        COMMERCIAL: "Gewerbeimmobilie",
        AGRICULTURAL: "Landwirtschaftliche Immobilie",
        LAND: "Grundstück",
        OTHER: "Sonstige",
      };

      const criteria = searchCriteria[type];

      return (
        <div
          key={type}
          style={{
            marginTop: 20,
            padding: 18,
            border: "1px solid #e2e8f0",
            borderRadius: 10,
          }}
        >
          <h4 style={styles.sectionHeading}>{labels[type] || type}</h4>

          <div style={styles.formGrid}>
            {[
              { field: "minPrice", label: "Mindestpreis (€)" },
              { field: "maxPrice", label: "Höchstpreis (€)" },
              { field: "minLivingArea", label: "Mindestwohnfläche (m²)" },
              { field: "maxLivingArea", label: "Höchstwohnfläche (m²)" },
              { field: "minRooms", label: "Mindestzimmerzahl" },
              { field: "maxRooms", label: "Höchstzimmerzahl" },
            ].map((item) => {
              const isPrice =
                item.field === "minPrice" ||
                item.field === "maxPrice";

              const value =
                criteria?.[item.field as keyof typeof criteria] || "";

              return (
                <div key={item.field} style={styles.field}>
                  <label style={styles.fieldLabel}>{item.label}</label>
                  <input
                    type={isPrice ? "text" : "number"}
                    inputMode={isPrice ? "numeric" : "decimal"}
                    min="0"
                    step="any"
                    style={styles.input}
                    value={
                      isPrice && value
                        ? Number(value).toLocaleString("de-DE")
                        : value
                    }
                    onChange={(e) => {
                      const newValue = isPrice
                        ? e.target.value.replace(/\D/g, "")
                        : e.target.value;

                      updateSearchCriteria(type, item.field, newValue);
                    }}
                  />
                </div>
              );
            })}
                        <div style={styles.field}>
              <label style={styles.fieldLabel}>Lagewunsch</label>
              <select
                style={styles.input}
                value={criteria?.locationType || ""}
                onChange={(e) =>
                  updateSearchCriteria(type, "locationType", e.target.value)
                }
              >
                <option value="">Bitte auswählen</option>
                <option value="URBAN">Städtisch</option>
                <option value="RURAL">Ländlich</option>
                <option value="ANY">Egal</option>
              </select>
            </div>

          </div>
                            
            <div style={{ marginTop: 20 }}>
              <h5 style={styles.sectionHeading}>Ausstattung</h5>
              <div style={{
                ...styles.formGrid,
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                columnGap: 24,
                rowGap: 16
              }}>
                {[
                  { field: "garage", label: "Garage" },
                  { field: "parkingSpace", label: "Stellplatz" },
                  { field: "balcony", label: "Balkon" },
                  { field: "terrace", label: "Terrasse" },
                  { field: "barrierFree", label: "Barrierefrei" },
                  { field: "garden", label: "Garten" },
                ].map((item) => (
                  <div key={item.field} style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(90px, 260px) 120px",
                    alignItems: "center",
                    gap: 12,
                    padding: "8px 0",
                    minWidth: 0
                  }}>
                    <label style={{
                      ...styles.fieldLabel,
                      marginBottom: 0,
                      fontSize: 15
                    }}>
                      {item.label}
                    </label>
                    <select
                      style={{ ...styles.input, flex: 1, minWidth: 110 }}
                      value={criteria?.[item.field as keyof typeof criteria] || "ANY"}
                      onChange={(e) =>
                        updateSearchCriteria(type, item.field, e.target.value)
                      }
                    >
                      <option value="YES">Ja</option>
                      <option value="NO">Nein</option>
                      <option value="ANY">Egal</option>
                    </select>
                  </div>
                ))}
              </div>

              </div>
              <div style={{ marginTop: 20 }}>

              <h5 style={styles.sectionHeading}>Umfeld</h5>
              <div style={{
                ...styles.formGrid,
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                columnGap: 24,
                rowGap: 16
              }}>
                {[
                  { field: "kindergarten", label: "Kindergarten" },
                  { field: "daycare", label: "Kindertagesstätte" },
                  { field: "primarySchool", label: "Grundschule" },
                  { field: "secondarySchools", label: "Weiterführende Schulen" },
                  { field: "publicTransport", label: "ÖPNV-Anbindung" },
                  { field: "convenientTraffic", label: "Verkehrsgünstige Lage" },
                  { field: "playground", label: "Spielplatz" },
                  { field: "leisureActivities", label: "Freizeitaktivitäten" },
                  { field: "doctors", label: "Ärzte" },
                  { field: "pharmacies", label: "Apotheken" },
                  { field: "dailyNeeds", label: "Deckung des täglichen Bedarfs" },
                ].map((item) => (
                  <div key={item.field} style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(90px, 260px) 120px",
                    alignItems: "center",
                    gap: 12,
                    padding: "8px 0",
                    minWidth: 0
                  }}>
                    <label style={{
                      ...styles.fieldLabel,
                      marginBottom: 0,
                      fontSize: 15
                    }}>
                      {item.label}
                    </label>
                    <select
                      style={{ ...styles.input, flex: 1, minWidth: 110 }}
                      value={criteria?.[item.field as keyof typeof criteria] || "ANY"}
                      onChange={(e) =>
                        updateSearchCriteria(type, item.field, e.target.value)
                      }
                    >
                      <option value="YES">Ja</option>
                      <option value="NO">Nein</option>
                      <option value="ANY">Egal</option>
                    </select>
                  </div>
                ))}
              </div>
           </div>
        </div>        
      );
    })}
  </div>
)}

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

            {editingId && (
              <div style={{ marginTop: 28, padding: 20, border: "1px solid #e2e8f0", borderRadius: 10 }}>
                <h3 style={styles.sectionHeading}>
                  Aktivitätshistorie
                </h3>

                <div style={{ marginTop: 16, padding: 16, background: "#f8fafc", borderRadius: 8 }}>
                  <h4 style={styles.sectionHeading}>Neue Aktivität erfassen</h4>

                  <div style={styles.field}>
                    <label style={styles.fieldLabel}>Aktivitätstyp</label>
                    <select
                      style={styles.input}
                      value={activityType}
                      onChange={(e) => setActivityType(e.target.value)}
                    >
                      <option value="Telefonat">Telefonat</option>
                      <option value="E-Mail">E-Mail</option>
                      <option value="Persönliches Gespräch">Persönliches Gespräch</option>
                      <option value="Immobilie angeboten">Immobilie angeboten</option>
                      <option value="Besichtigung">Besichtigung</option>
                      <option value="Rückruf / Wiedervorlage">Rückruf / Wiedervorlage</option>
                      <option value="Sonstiges">Sonstiges</option>
                    </select>
                  </div>

                  <div style={{ ...styles.field, marginTop: 12 }}>
                    <label style={styles.fieldLabel}>Betreff</label>
                    <input
                      style={styles.input}
                      value={activitySubject}
                      onChange={(e) => setActivitySubject(e.target.value)}
                      placeholder="Betreff der Aktivität"
                    />
                  </div>

                  <div style={{ ...styles.field, marginTop: 12 }}>
                    <label style={styles.fieldLabel}>Datum und Uhrzeit</label>
                    <input
                      type="datetime-local"
                      style={styles.input}
                      value={activityDate}
                      onChange={(e) => setActivityDate(e.target.value)}
                    />
                  </div>

                  <div style={{ ...styles.field, marginTop: 12 }}>
                    <label style={styles.fieldLabel}>Notizen</label>
                    <textarea
                      style={{ ...styles.input, minHeight: 90, resize: "vertical" }}
                      value={activityNotes}
                      onChange={(e) => setActivityNotes(e.target.value)}
                      placeholder="Gesprächsinhalt, Vereinbarungen, nächste Schritte ..."
                    />
                  </div>

                  <button
                    type="button"
                    style={{ ...styles.primaryButton, marginTop: 14 }}
                    onClick={saveActivity}
                  >
                    Aktivität speichern
                  </button>
                </div>

                {activityLoading ? (
                  <p style={styles.muted}>Aktivitäten werden geladen ...</p>
                ) : activities.length === 0 ? (
                  <p style={styles.muted}>
                    Bisher sind keine Aktivitäten vorhanden.
                  </p>
                ) : (
                  activities.map((activity) => (
                    <div
                      key={activity.id}
                      style={{
                        padding: 14,
                        marginTop: 12,
                        border: "1px solid #e2e8f0",
                        borderRadius: 8,
                      }}
                    >
                      <strong>{activity.activityType}</strong>

                      <p style={styles.muted}>
                        {new Date(activity.activityDate).toLocaleString("de-DE")}
                      </p>

                      {activity.subject && (
                        <p><strong>{activity.subject}</strong></p>
                      )}

                      {activity.notes && (
                        <p style={{ whiteSpace: "pre-wrap" }}>
                          {activity.notes}
                        </p>
                      )}

                      {activity.notes && kontaktForm.email && (
                        <button
                          type="button"
                          style={{ ...styles.secondaryButton, marginTop: 10 }}
                          onClick={() => {
                            const subject = encodeURIComponent(
                              activity.subject || "Rückmeldung zu unserem Gespräch"
                            );

                            const body = encodeURIComponent(
                              `Guten Tag,\n\nbezugnehmend auf unser Gespräch:\n\n${activity.notes}\n\nMit freundlichen Grüßen`
                            );

                            window.location.href = `mailto:${kontaktForm.email}?subject=${subject}&body=${body}`;
                          }}
                        >
                          E-Mail vorbereiten
                        </button>
                      )}

                      {activity.employee && (
                        <p style={styles.muted}>
                          Mitarbeiter: {activity.employee.firstName} {activity.employee.lastName}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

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
                        {item.locations
                            .map((location) =>
                            location.radiusKm !== null
                                ? `${location.city} (Umkreis ${location.radiusKm} km)`
                                : location.city
                           )
                           .join(", ") || "–"}
                      </td>
                      <td style={styles.td}>
                        {item.propertyTypes.map((type) =>
                          type === "APARTMENT"
                            ? "Wohnung"
                            : type === "HOUSE"
                              ? "Haus"
                              : type === "MIXED_USE"
                                ? "Gemischt genutzt"
                                : type === "COMMERCIAL"
                                  ? "Gewerbe"
                                  : type === "AGRICULTURAL"
                                    ? "Landwirtschaft"
                                    : type === "LAND"
                                      ? "Grundstück"
                                      : type === "OTHER"
                                        ? "Sonstige"
                                        : type
                        ).join(", ") || "–"}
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
                      <td style={styles.td}>
                        <button
                          type="button"
                          style={styles.secondaryButton}
                          onClick={() => startEditInteressent(item)}
                        >
                          Bearbeiten
                        </button>

                        <button
                          type="button"
                          style={styles.secondaryButton}
                          onClick={() => deleteInteressent(item)}
                        >
                          Löschen
                        </button>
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

