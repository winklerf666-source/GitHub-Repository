
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Property = {
  id: string;
  title: string;
  propertyType: string;
  propertySubType?: string | null;
  developmentStatus?: string | null;
  status: string;
  description?: string | null;
  street?: string | null;
  postalCode?: string | null;
  city?: string | null;
  price?: number | null;
  livingArea?: number | null;
  rooms?: number | null;
  employee?: string | null;
  employeeName?: string | null;
  ownershipRelation?: string | null;
  createdAt?: string;
  images?: {
    id: string;
    fileName: string;
    contentType: string;
    altText?: string | null;
    sortOrder: number;
  }[];
  owners?: {
    id: string;
    contactId: string;
    sharePercent?: number | null;
    notes?: string | null;
    status?: string | null;
    contact: {
      id: string;
      kind: "PERSON" | "COMPANY";
      contactType?: string | null;
      salutation?: string | null;
      title?: string | null;
      firstName?: string | null;
      lastName?: string | null;
      companyName?: string | null;
      phone?: string | null;
      phoneBusiness?: string | null;
      availabilityFrom?: string | null;
      availabilityTo?: string | null;
      mobile?: string | null;
      email?: string | null;
      street?: string | null;
      postalCode?: string | null;
      city?: string | null;
    };
  }[];
};

type UserRole = "ADMIN" | "MANAGEMENT" | "EMPLOYEE";

type OwnerStatus =
  | "Eigentümer"
  | "Eigentümerin"
  | "Erbengemeinschaft"
  | "Eigentümergemeinschaft"
  | "Unternehmen";

type PropertyOwnerDraft = {
  kind: "PERSON" | "COMPANY";
  status: OwnerStatus;
  contactId: string;
  salutation: string;
  title: string;
  firstName: string;
  lastName: string;
  companyName: string;
  phone: string;
  phoneBusiness: string;
  availabilityFrom: string;
  availabilityTo: string;
  mobile: string;
  email: string;
  street: string;
  houseNumber: string;
  postalCode: string;
  city: string;
  sharePercent?: string;
};

type PropertyForm = {
  title: string;
  propertyType: string;
  propertySubType: string;
  developmentStatus: string;
  status: string;
  street: string;
  houseNumber: string;
  postalCode: string;
  city: string;
  price: string;
  livingArea: string;
  rooms: string;
  employee: string;
  description: string;
  ownershipRelation: string;
  owners: PropertyOwnerDraft[];
};

const ownerStatuses: OwnerStatus[] = [
  "Eigentümer",
  "Eigentümerin",
  "Erbengemeinschaft",
  "Eigentümergemeinschaft",
  "Unternehmen",
];

const titleOptions = ["Dr.", "Prof.", "Prof. Dr."];

const propertyTypes = [
  "Wohnungen",
  "Häuser",
  "Gemischt genutzte Immobilien",
  "Gewerbeimmobilien",
  "Landwirtschaftliche Immobilien",
  "Grundstücke",
  "Sonstige",
];

const apartmentSubTypes = [
  "Eigentumswohnung",
  "Etagenwohnung",
  "Dachgeschosswohnung",
  "Erdgeschosswohnung",
  "Maisonettewohnung",
  "Penthousewohnung",
  "Loftwohnung",
  "Souterrainwohnung",
  "Terrassenwohnung",
  "Gartenwohnung",
  "Einliegerwohnung",
  "Apartment",
  "Mikroapartment",
  "Studentenwohnung",
  "Seniorenwohnung",
  "Ferienwohnung",
  "Serviced Apartment",
  "Luxuswohnung",
  "Sozialwohnung",
  "Wohngemeinschaft (WG)",
  "Barrierefreie Wohnung",
];

const houseSubTypes = [
  "Einfamilienhaus",
  "Zweifamilienhaus",
  "Mehrfamilienhaus",
  "Doppelhaushälfte",
  "Reihenendhaus",
  "Reihenmittelhaus",
  "Reihenhaus",
  "Bungalow",
  "Villa",
  "Landhaus",
  "Bauernhaus",
  "Fachwerkhaus",
  "Stadthaus",
  "Architektenhaus",
  "Passivhaus",
  "Niedrigenergiehaus",
  "Ferienhaus",
  "Wochenendhaus",
  "Chalet",
  "Mehrgenerationenhaus",
  "Resthof",
  "Schwedenhaus",
  "Tiny House",
];

const mixedUseSubTypes = [
  "Wohnen und Gewerbe",
  "Wohnen und Büro",
  "Wohnen und Einzelhandel",
  "Wohnen und Gastronomie",
  "Wohnen und Praxis",
  "Wohnen und Werkstatt",
  "Wohnen und Lager",
  "Wohn- und Geschäftshaus",
  "Wohn- und Geschäftshaus mit mehreren Gewerbeeinheiten",
  "Landwirtschaftliches Wohnen mit Gewerbe",
  "Sonstige gemischte Nutzung",
];

const commercialSubTypes = [
  "Bürogebäude",
  "Büro",
  "Einzelhandel",
  "Ladenlokal",
  "Einkaufszentrum",
  "Fachmarktzentrum",
  "Lagerhalle",
  "Logistikhalle",
  "Produktionshalle",
  "Werkstatt",
  "Industriegebäude",
  "Gastronomie",
  "Restaurant",
  "Café",
  "Hotel",
  "Pension",
  "Praxis",
  "Kanzlei",
  "Gewerbepark",
  "Geschäftsgebäude",
  "Selfstorage",
  "Sonstige Gewerbeimmobilie",
];

const agriculturalSubTypes = [
  "Bauernhof",
  "Resthof",
  "Aussiedlerhof",
  "Reiterhof",
  "Pferdehof",
  "Reitanlage",
  "Gestüt",
  "Weingut",
  "Winzerhof",
  "Obstbaubetrieb",
  "Gemüsebaubetrieb",
  "Gärtnerei",
  "Baumschule",
  "Landwirtschaftliche Halle",
  "Stallgebäude",
  "Scheune",
  "Sonstige landwirtschaftliche Immobilie",
];

const landSubTypes = [
  "Baugrundstück",
  "Bauerwartungsland",
  "Erbbaurechtsgrundstück",
  "Gewerbegrundstück",
  "Freizeitgrundstück",
  "Gartengrundstück",
  "Ackerland",
  "Grünland",
  "Wiese",
  "Weidefläche",
  "Landwirtschaftliche Nutzfläche",
  "Forstwirtschaftliche Fläche",
];

const developmentStatuses = [
  "Voll erschlossen",
  "Teilerschlossen",
  "Nicht erschlossen",
  "Keine Angabe",
];

const statuses = [
  "Entwurf",
  "Aktiv",
  "Reserviert",
  "Verkauft",
  "Vermietet",
  "Archiviert",
];

function splitStreet(value?: string | null) {
  const street = (value || "").trim();

  if (!street) {
    return { street: "", houseNumber: "" };
  }

  const match = street.match(
    /^(.+?)\s+(\d+\s*[a-zA-Z]?(?:\s*[-/]\s*\d+\s*[a-zA-Z]?)?)$/
  );

  if (!match) {
    return { street, houseNumber: "" };
  }

  return {
    street: match[1].trim(),
    houseNumber: match[2].trim(),
  };
}

function joinStreet(street: string, houseNumber: string) {
  return [street.trim(), houseNumber.trim()].filter(Boolean).join(" ");
}

function getOwnerStatus(owner: {
  status?: string | null;
  kind: "PERSON" | "COMPANY";
  contactType?: string | null;
}): OwnerStatus {
  const possibleStatus = owner.status || owner.contactType;

  if (
    possibleStatus &&
    ownerStatuses.includes(possibleStatus as OwnerStatus)
  ) {
    return possibleStatus as OwnerStatus;
  }

  return owner.kind === "COMPANY" ? "Unternehmen" : "Eigentümer";
}

function emptyOwner(): PropertyOwnerDraft {
  return {
    kind: "PERSON",
    status: "Eigentümer",
    contactId: "",
    salutation: "",
    title: "",
    firstName: "",
    lastName: "",
    companyName: "",
    phone: "",
    phoneBusiness: "",
    availabilityFrom: "",
    availabilityTo: "",
    mobile: "",
    email: "",
    street: "",
    houseNumber: "",
    postalCode: "",
    city: "",
    sharePercent: "",
  };
}

const emptyForm: PropertyForm = {
  title: "",
  propertyType: "Wohnungen",
  propertySubType: "",
  developmentStatus: "",
  status: "Entwurf",
  street: "",
  houseNumber: "",
  postalCode: "",
  city: "",
  price: "",
  livingArea: "",
  rooms: "",
  employee: "",
  description: "",
  ownershipRelation: "",
  owners: [emptyOwner()],
};

function formatPrice(price?: number | null) {
  if (price == null) return "–";

  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(price);
}

function formatPriceInput(value: string) {
  if (!value) return "";

  const [whole, fraction] = value.split(".");
  const formattedWhole = whole
    ? Number(whole).toLocaleString("de-DE")
    : "0";

  return fraction !== undefined
    ? `${formattedWhole},${fraction}`
    : formattedWhole;
}

function statusStyle(status: string) {
  switch (status) {
    case "Aktiv":
      return "bg-green-100 text-green-700";
    case "Verkauft":
      return "bg-blue-100 text-blue-700";
    case "Vermietet":
      return "bg-purple-100 text-purple-700";
    case "Reserviert":
      return "bg-amber-100 text-amber-700";
    case "Archiviert":
      return "bg-gray-200 text-gray-600";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function getEmployeeName(property: Property) {
  return property.employee || property.employeeName || "Nicht zugewiesen";
}

export default function ImmobilienPage() {
  const router = useRouter();
  const [properties, setProperties] = useState<Property[]>([]);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Alle");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PropertyForm>({ ...emptyForm });
  const [ownerMatches, setOwnerMatches] = useState<any[]>([]);
  const [showOwnerConfirmation, setShowOwnerConfirmation] = useState(false);
  const [ownerMatchIndex, setOwnerMatchIndex] = useState<number | null>(null);

  const isManager = role === "ADMIN" || role === "MANAGEMENT";

  async function loadProperties() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/immobilien");

      if (!response.ok) {
        throw new Error("Immobilien konnten nicht geladen werden.");
      }

      const userRole = response.headers.get("X-User-Role");

      if (
        userRole === "ADMIN" ||
        userRole === "MANAGEMENT" ||
        userRole === "EMPLOYEE"
      ) {
        setRole(userRole);
      }

      const data = await response.json();
      setProperties(data);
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

  useEffect(() => {
    loadProperties();
  }, []);

  function openNewForm() {
    setEditingId(null);
    setForm({ ...emptyForm, owners: [emptyOwner()] });
    setError("");
    setShowForm(true);
  }

  function openEditForm(property: Property) {
    const propertyAddress = splitStreet(property.street);

    setEditingId(property.id);

    setForm({
      title: property.title || "",
      propertyType: property.propertyType || "Wohnungen",
      propertySubType: property.propertySubType || "",
      developmentStatus: property.developmentStatus || "",
      status: property.status || "Entwurf",
      street: propertyAddress.street,
      houseNumber: propertyAddress.houseNumber,
      postalCode: property.postalCode || "",
      city: property.city || "",
      price: property.price != null ? String(property.price) : "",
      livingArea:
        property.livingArea != null ? String(property.livingArea) : "",
      rooms: property.rooms != null ? String(property.rooms) : "",
      employee: getEmployeeName(property),
      description: property.description || "",
      ownershipRelation: property.ownershipRelation || "",
      owners:
        property.owners && property.owners.length > 0
          ? property.owners.map((owner) => {
              const ownerAddress = splitStreet(owner.contact.street);
              const ownerStatus = getOwnerStatus({
                status: owner.status,
                contactType: owner.contact.contactType,
                kind: owner.contact.kind,
              });

              return {
                kind: ownerStatus === "Unternehmen" ? "COMPANY" : "PERSON",
                status: ownerStatus,
                contactId: owner.contactId,
                salutation: owner.contact.salutation || "",
                title: owner.contact.title || "",
                firstName: owner.contact.firstName || "",
                lastName: owner.contact.lastName || "",
                companyName: owner.contact.companyName || "",
                phone: owner.contact.phone || "",
                phoneBusiness: owner.contact.phoneBusiness || "",
                availabilityFrom: owner.contact.availabilityFrom || "",
                availabilityTo: owner.contact.availabilityTo || "",
                mobile: owner.contact.mobile || "",
                email: owner.contact.email || "",
                street: ownerAddress.street,
                houseNumber: ownerAddress.houseNumber,
                postalCode: owner.contact.postalCode || "",
                city: owner.contact.city || "",
                sharePercent:
                  owner.sharePercent != null ? String(owner.sharePercent) : "",
              };
            })
          : [emptyOwner()],
    });

    setError("");
    setShowForm(true);
  }

  async function checkOwnerMatches() {
    for (let index = 0; index < form.owners.length; index++) {
      const owner = form.owners[index];

      const hasName =
        owner.kind === "PERSON"
          ? owner.lastName.trim() !== ""
          : owner.companyName.trim() !== "";

      if (!hasName || owner.contactId) continue;

      const response = await fetch("/api/immobilien/eigentuemer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...owner,
          contactType: owner.status,
          street: joinStreet(owner.street, owner.houseNumber),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Eigentümer konnten nicht geprüft werden."
        );
      }

      if (data.matches?.length > 0) {
        setOwnerMatches(data.matches);
        setOwnerMatchIndex(index);
        setShowOwnerConfirmation(true);
        return true;
      }
    }

    return false;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.title.trim()) {
      setError("Bitte gib einen Immobilientitel ein.");
      return;
    }

    const shareTotal = form.owners.reduce((total, owner) => {
      if (owner.sharePercent === "" || owner.sharePercent == null) {
        return total;
      }

      return total + Number(String(owner.sharePercent).replace(",", "."));
    }, 0);

    if (
      form.owners.some((owner) => {
        if (owner.sharePercent === "" || owner.sharePercent == null) {
          return false;
        }

        const value = Number(String(owner.sharePercent).replace(",", "."));
        return !Number.isFinite(value) || value < 0 || value > 100;
      })
    ) {
      setError("Ein einzelner Eigentumsanteil muss zwischen 0 und 100 % liegen.");
      return;
    }

    if (shareTotal > 100.000001) {
      setError(
        `Die Summe der Eigentumsanteile beträgt ${shareTotal.toLocaleString("de-DE")} %. Erlaubt sind höchstens 100 %.`
      );
      return;
    }

    try {
      setSaving(true);
      setError("");

      const hasMatches = await checkOwnerMatches();

      if (hasMatches) {
        setSaving(false);
        return;
      }

      const payload = {
        ...form,
        street: joinStreet(form.street, form.houseNumber),
        owners: form.owners.map((owner) => ({
          ...owner,
          contactType: owner.status,
          street: joinStreet(owner.street, owner.houseNumber),
          kind: owner.status === "Unternehmen" ? "COMPANY" : "PERSON",
        })),
      };

      const response = await fetch("/api/immobilien", {
        method: editingId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          editingId ? { id: editingId, ...payload } : payload
        ),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Die Immobilie konnte nicht gespeichert werden."
        );
      }

      if (editingId) {
        setProperties((current) =>
          current.map((property) =>
            property.id === editingId ? data : property
          )
        );
      } else {
        setProperties((current) => [data, ...current]);
      }

      setForm({ ...emptyForm, owners: [emptyOwner()] });
      setEditingId(null);
      setShowForm(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Beim Speichern ist ein Fehler aufgetreten."
      );
    } finally {
      setSaving(false);
    }
  }

  async function uploadPropertyImages(
    propertyId: string,
    files: FileList | null
  ) {
    if (!files || files.length === 0) return;

    try {
      setUploadingImages(true);
      setError("");

      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("propertyId", propertyId);
        formData.append("file", file);

        const response = await fetch("/api/immobilienbilder", {
          method: "POST",
          body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Ein Bild konnte nicht hochgeladen werden."
          );
        }
      }

      await loadProperties();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Die Bilder konnten nicht hochgeladen werden."
      );
    } finally {
      setUploadingImages(false);
    }
  }

  async function changeStatus(property: Property, newStatus: string) {
    try {
      setError("");

      const response = await fetch("/api/immobilien", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: property.id,
          status: newStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Der Status konnte nicht geändert werden."
        );
      }

      setProperties((current) =>
        current.map((item) =>
          item.id === property.id ? data : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Der Status konnte nicht geändert werden."
      );
      await loadProperties();
    }
  }

  async function deleteProperty(property: Property) {
    const confirmed = window.confirm(
      `Möchtest du die Immobilie "${property.title}" wirklich löschen?`
    );

    if (!confirmed) return;

    try {
      setError("");

      const response = await fetch("/api/immobilien", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: property.id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Die Immobilie konnte nicht gelöscht werden."
        );
      }

      setProperties((current) =>
        current.filter((item) => item.id !== property.id)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Beim Löschen ist ein Fehler aufgetreten."
      );
    }
  }

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      const searchText = search.toLowerCase();

      const matchesSearch = [
        property.title,
        property.street,
        property.postalCode,
        property.city,
        getEmployeeName(property),
        property.propertyType,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(searchText)
        );

      const matchesStatus =
        filterStatus === "Alle" || property.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [properties, search, filterStatus]);

  const activeCount = properties.filter(
    (property) => property.status === "Aktiv"
  ).length;

  const soldCount = properties.filter(
    (property) => property.status === "Verkauft"
  ).length;

  const rentedCount = properties.filter(
    (property) => property.status === "Vermietet"
  ).length;

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  function updateOwner(index: number, changes: Partial<PropertyOwnerDraft>) {
    setForm((current) => ({
      ...current,
      owners: current.owners.map((owner, i) =>
        i === index ? { ...owner, ...changes } : owner
      ),
    }));
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {showForm ? (
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setForm({ ...emptyForm, owners: [emptyOwner()] });
                  setError("");
                }}
                className="rounded-lg border border-gray-300 bg-gray-200 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-300"
              >
                ← Zurück
              </button>
            ) : (
              <button
                type="button"
                onClick={() => router.push("/")}
                className="rounded-lg border border-gray-300 bg-gray-200 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-300"
              >
                ← Zurück
              </button>
            )}

            {!showForm && (
              <button
                type="button"
                onClick={openNewForm}
                className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                + Immobilie hinzufügen
              </button>
            )}
          </div>

          <div>
            <p className="text-sm font-medium text-blue-600">ImmoFinaPro</p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">
              Immobilien
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Verwalte deine Immobilien und behalte den Überblick.
            </p>
            {role && (
              <p className="mt-2 text-xs text-gray-400">
                Angemeldet als: {role}
              </p>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {showOwnerConfirmation && ownerMatchIndex !== null && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-4">
            <h3 className="font-semibold text-amber-900">
              Eigentümer möglicherweise bereits bekannt
            </h3>

            <p className="mt-2 text-sm text-amber-800">
              Bitte prüfe, ob einer dieser Kontakte bereits der gesuchte Eigentümer ist.
            </p>

            {ownerMatches.map((contact) => {
              const address = splitStreet(contact.street);

              return (
                <div key={contact.id} className="mt-3 rounded-lg bg-white p-3 text-sm">
                  <strong>
                    {contact.kind === "COMPANY"
                      ? contact.companyName
                      : `${contact.salutation || ""} ${contact.title || ""} ${contact.firstName || ""} ${contact.lastName || ""}`}
                  </strong>
                  <p>
                    {[address.street, address.houseNumber].filter(Boolean).join(" ")}
                  </p>
                  <p>{contact.postalCode} {contact.city}</p>
                  <p>Telefon privat: {contact.phone}</p>
                  <p>Telefon Geschäft: {contact.phoneBusiness}</p>
                  <p>Mobil: {contact.mobile}</p>
                  <p>
                    Erreichbar: {contact.availabilityFrom || "–"} bis {contact.availabilityTo || "–"}
                  </p>
                  <p>{contact.email}</p>

                  <button
                    type="button"
                    onClick={() => {
                      const ownerAddress = splitStreet(contact.street);

                      setForm((current) => ({
                        ...current,
                        owners: current.owners.map((owner, index) =>
                          index === ownerMatchIndex
                            ? {
                                ...owner,
                                contactId: contact.id,
                                kind: contact.kind,
                                status:
                                  contact.contactType &&
                                  ownerStatuses.includes(contact.contactType)
                                    ? contact.contactType
                                    : contact.kind === "COMPANY"
                                      ? "Unternehmen"
                                      : owner.status,
                                salutation: contact.salutation || "",
                                title: contact.title || "",
                                firstName: contact.firstName || "",
                                lastName: contact.lastName || "",
                                companyName: contact.companyName || "",
                                phone: contact.phone || "",
                                phoneBusiness: contact.phoneBusiness || "",
                                availabilityFrom: contact.availabilityFrom || "",
                                availabilityTo: contact.availabilityTo || "",
                                mobile: contact.mobile || "",
                                email: contact.email || "",
                                street: ownerAddress.street,
                                houseNumber: ownerAddress.houseNumber,
                                postalCode: contact.postalCode || "",
                                city: contact.city || "",
                              }
                            : owner
                        ),
                      }));

                      setShowOwnerConfirmation(false);
                      setOwnerMatches([]);
                      setOwnerMatchIndex(null);
                      setError("");
                    }}
                    className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    Vorhandenen Eigentümer übernehmen
                  </button>
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setForm((current) => ({
                  ...current,
                  owners: current.owners.map((owner, index) =>
                    index === ownerMatchIndex
                      ? { ...owner, contactId: "NEW" }
                      : owner
                  ),
                }));

                setShowOwnerConfirmation(false);
                setOwnerMatches([]);
                setOwnerMatchIndex(null);
                setError("");
              }}
              className="mt-4 rounded-lg border border-amber-400 px-4 py-2 text-sm font-medium text-amber-900 hover:bg-amber-100"
            >
              Keiner davon – neuen Eigentümer anlegen
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Immobilien gesamt</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {properties.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Aktiv</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {activeCount}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Verkauft</p>
            <p className="mt-2 text-3xl font-bold text-blue-600">
              {soldCount}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Vermietet</p>
            <p className="mt-2 text-3xl font-bold text-purple-600">
              {rentedCount}
            </p>
          </div>
        </div>

        {showForm && (
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">
            <h2 className="mb-6 text-xl font-bold text-gray-900">
              {editingId ? "Immobilie bearbeiten" : "Neue Immobilie anlegen"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-5">
                <section className="rounded-xl border border-gray-200 bg-white p-5">
                  <h3 className="mb-4 text-base font-semibold text-gray-800">
                    Grunddaten
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
                    <div className="2xl:col-span-3">
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Immobilienname *
                      </label>
                      <input
                        className={inputClass}
                        placeholder="z. B. Moderne 3-Zimmer-Wohnung"
                        value={form.title}
                        onChange={(e) =>
                          setForm({ ...form, title: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Hauptkategorie
                      </label>
                      <select
                        className={inputClass}
                        value={form.propertyType}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            propertyType: e.target.value,
                            propertySubType: "",
                          })
                        }
                      >
                        {propertyTypes.map((type) => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>

                    {form.propertyType === "Wohnungen" && (
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                          Wohnungsart
                        </label>
                        <select
                          className={inputClass}
                          value={form.propertySubType}
                          onChange={(e) =>
                            setForm({ ...form, propertySubType: e.target.value })
                          }
                        >
                          <option value="">Bitte auswählen</option>
                          {apartmentSubTypes.map((type) => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {form.propertyType === "Häuser" && (
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                          Hausart
                        </label>
                        <select
                          className={inputClass}
                          value={form.propertySubType}
                          onChange={(e) =>
                            setForm({ ...form, propertySubType: e.target.value })
                          }
                        >
                          <option value="">Bitte auswählen</option>
                          {houseSubTypes.map((type) => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {form.propertyType === "Gemischt genutzte Immobilien" && (
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                          Art der gemischten Nutzung
                        </label>
                        <select
                          className={inputClass}
                          value={form.propertySubType}
                          onChange={(e) =>
                            setForm({ ...form, propertySubType: e.target.value })
                          }
                        >
                          <option value="">Bitte auswählen</option>
                          {mixedUseSubTypes.map((type) => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {form.propertyType === "Gewerbeimmobilien" && (
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                          Art der Gewerbeimmobilie
                        </label>
                        <select
                          className={inputClass}
                          value={form.propertySubType}
                          onChange={(e) =>
                            setForm({ ...form, propertySubType: e.target.value })
                          }
                        >
                          <option value="">Bitte auswählen</option>
                          {commercialSubTypes.map((type) => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {form.propertyType === "Landwirtschaftliche Immobilien" && (
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                          Art der landwirtschaftlichen Immobilie
                        </label>
                        <select
                          className={inputClass}
                          value={form.propertySubType}
                          onChange={(e) =>
                            setForm({ ...form, propertySubType: e.target.value })
                          }
                        >
                          <option value="">Bitte auswählen</option>
                          {agriculturalSubTypes.map((type) => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {form.propertyType === "Grundstücke" && (
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                          Grundstücksart
                        </label>
                        <select
                          className={inputClass}
                          value={form.propertySubType}
                          onChange={(e) =>
                            setForm({ ...form, propertySubType: e.target.value })
                          }
                        >
                          <option value="">Bitte auswählen</option>
                          {landSubTypes.map((type) => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {form.propertyType === "Grundstücke" && (
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                          Erschließungszustand
                        </label>
                        <select
                          className={inputClass}
                          value={form.developmentStatus}
                          onChange={(e) =>
                            setForm({ ...form, developmentStatus: e.target.value })
                          }
                        >
                          <option value="">Bitte auswählen</option>
                          {developmentStatuses.map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Status
                      </label>
                      <select
                        className={inputClass}
                        value={form.status}
                        onChange={(e) =>
                          setForm({ ...form, status: e.target.value })
                        }
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </section>

                <section className="rounded-xl border border-gray-200 bg-white p-5">
                  <h3 className="mb-4 text-base font-semibold text-gray-800">
                    Adresse
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Straße
                      </label>
                      <input
                        className={inputClass}
                        placeholder="Musterstraße"
                        value={form.street}
                        onChange={(e) =>
                          setForm({ ...form, street: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Hausnummer
                      </label>
                      <input
                        className={inputClass}
                        placeholder="12a"
                        value={form.houseNumber}
                        onChange={(e) =>
                          setForm({ ...form, houseNumber: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Postleitzahl
                      </label>
                      <input
                        className={inputClass}
                        placeholder="70173"
                        value={form.postalCode}
                        onChange={(e) =>
                          setForm({ ...form, postalCode: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Ort
                      </label>
                      <input
                        className={inputClass}
                        placeholder="Stuttgart"
                        value={form.city}
                        onChange={(e) =>
                          setForm({ ...form, city: e.target.value })
                        }
                      />
                    </div>
                  </div>
                </section>

                <section className="rounded-xl border border-gray-200 bg-white p-5">
                  <h3 className="mb-4 text-base font-semibold text-gray-800">
                    Objektdaten
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Preis in Euro
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        className={inputClass}
                        placeholder="350.000"
                        value={formatPriceInput(form.price)}
                        onChange={(e) => {
                          const cleaned = e.target.value
                            .replace(/\./g, "")
                            .replace(/[^\d,]/g, "");

                          const commaIndex = cleaned.indexOf(",");

                          const normalized =
                            commaIndex === -1
                              ? cleaned
                              : `${cleaned.slice(0, commaIndex)}.${cleaned
                                  .slice(commaIndex + 1)
                                  .replace(/,/g, "")
                                  .slice(0, 2)}`;

                          setForm({ ...form, price: normalized });
                        }}
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Wohnfläche in m²
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className={inputClass}
                        placeholder="95"
                        value={form.livingArea}
                        onChange={(e) =>
                          setForm({ ...form, livingArea: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Zimmer
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        className={inputClass}
                        placeholder="3.5"
                        value={form.rooms}
                        onChange={(e) =>
                          setForm({ ...form, rooms: e.target.value })
                        }
                      />
                    </div>

                    {isManager && (
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                          Zuständiger Mitarbeiter
                        </label>
                        <input
                          className={inputClass}
                          placeholder="Name des Mitarbeiters"
                          value={form.employee}
                          onChange={(e) =>
                            setForm({ ...form, employee: e.target.value })
                          }
                        />
                      </div>
                    )}
                  </div>
                </section>

                <section className="rounded-xl border border-gray-200 bg-white p-5">
                  <h3 className="mb-4 text-base font-semibold text-gray-800">
                    Beschreibung
                  </h3>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Beschreibung
                    </label>
                    <textarea
                      rows={4}
                      className={inputClass}
                      placeholder="Weitere Informationen zur Immobilie ..."
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                    />
                  </div>
                </section>

                <section className="rounded-xl border border-gray-200 bg-white p-5">
                  <h3 className="mb-4 text-base font-semibold text-gray-800">
                    Eigentümer der Immobilie
                  </h3>

                  <div className="space-y-6">
                    {form.owners.map((owner, index) => (
                      <div
                        key={index}
                        className="border-t border-gray-200 py-5 first:border-t-0 first:pt-0 last:pb-0"
                      >
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                          <h4 className="shrink-0 font-semibold text-gray-800">
                            Eigentümer {index + 1}
                          </h4>

                          {index === 0 ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <label className="whitespace-nowrap text-sm font-medium text-gray-700">
                                Eigentumsverhältnis
                              </label>
                              <select
                                value={form.ownershipRelation}
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    ownershipRelation: e.target.value,
                                  })
                                }
                                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
                              >
                                <option value="">Bitte auswählen</option>
                                <option value="SOLE_OWNER">Alleininhaber</option>
                                <option value="MARRIED_COUPLE">Ehepaar</option>
                                <option value="COUPLE">Paar</option>
                                <option value="FAMILY">Familie</option>
                                <option value="SIBLINGS">Geschwister</option>
                                <option value="HEIR_COMMUNITY">Erbengemeinschaft</option>
                                <option value="COMPANY">Unternehmen</option>
                              </select>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setForm({
                                  ...form,
                                  owners: form.owners.filter((_, i) => i !== index),
                                })
                              }
                              className="text-sm text-red-600 hover:text-red-700"
                            >
                              Entfernen
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
                          <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                              Status
                            </label>
                            <select
                              className={inputClass}
                              value={owner.status}
                              onChange={(e) => {
                                const newStatus = e.target.value as OwnerStatus;

                                updateOwner(index, {
                                  status: newStatus,
                                  kind:
                                    newStatus === "Unternehmen"
                                      ? "COMPANY"
                                      : "PERSON",
                                  contactId: "",
                                  salutation: "",
                                  title: "",
                                  firstName: "",
                                  lastName: "",
                                  companyName: "",
                                });
                              }}
                            >
                              {ownerStatuses.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          </div>

                          {owner.status === "Unternehmen" ? (
                            <div>
                              <label className="mb-1 block text-sm font-medium text-gray-700">
                                Firmenname
                              </label>
                              <input
                                className={inputClass}
                                value={owner.companyName}
                                onChange={(e) =>
                                  updateOwner(index, {
                                    companyName: e.target.value,
                                  })
                                }
                              />
                            </div>
                          ) : (
                            <>
                              <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                  Anrede
                                </label>
                                <select
                                  className={inputClass}
                                  value={owner.salutation}
                                  onChange={(e) =>
                                    updateOwner(index, {
                                      salutation: e.target.value,
                                    })
                                  }
                                >
                                  <option value="">Bitte wählen</option>
                                  <option value="Herr">Herr</option>
                                  <option value="Frau">Frau</option>
                                  <option value="Divers">Divers</option>
                                </select>
                              </div>

                              <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                  Titel
                                </label>
                                <select
                                  className={inputClass}
                                  value={owner.title}
                                  onChange={(e) =>
                                    updateOwner(index, {
                                      title: e.target.value,
                                    })
                                  }
                                >
                                  <option value="">Kein Titel</option>
                                  {titleOptions.map((title) => (
                                    <option key={title} value={title}>
                                      {title}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                  Vorname
                                </label>
                                <input
                                  className={inputClass}
                                  value={owner.firstName}
                                  onChange={(e) =>
                                    updateOwner(index, {
                                      firstName: e.target.value,
                                    })
                                  }
                                />
                              </div>

                              <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                  Nachname
                                </label>
                                <input
                                  className={inputClass}
                                  value={owner.lastName}
                                  onChange={(e) =>
                                    updateOwner(index, {
                                      lastName: e.target.value,
                                    })
                                  }
                                />
                              </div>
                            </>
                          )}

                          <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                              Straße
                            </label>
                            <input
                              className={inputClass}
                              placeholder="Musterstraße"
                              value={owner.street}
                              onChange={(e) =>
                                updateOwner(index, { street: e.target.value })
                              }
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                              Hausnummer
                            </label>
                            <input
                              className={inputClass}
                              placeholder="12a"
                              value={owner.houseNumber}
                              onChange={(e) =>
                                updateOwner(index, {
                                  houseNumber: e.target.value,
                                })
                              }
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                              PLZ
                            </label>
                            <input
                              className={inputClass}
                              value={owner.postalCode}
                              onChange={(e) =>
                                updateOwner(index, {
                                  postalCode: e.target.value,
                                })
                              }
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                              Ort
                            </label>
                            <input
                              className={inputClass}
                              value={owner.city}
                              onChange={(e) =>
                                updateOwner(index, { city: e.target.value })
                              }
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                              Telefon privat
                            </label>
                            <input
                              type="tel"
                              className={inputClass}
                              value={owner.phone}
                              onChange={(e) =>
                                updateOwner(index, { phone: e.target.value })
                              }
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                              Telefon Geschäft
                            </label>
                            <input
                              type="tel"
                              className={inputClass}
                              value={owner.phoneBusiness}
                              onChange={(e) =>
                                updateOwner(index, {
                                  phoneBusiness: e.target.value,
                                })
                              }
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                              Erreichbar von
                            </label>
                            <input
                              type="time"
                              className={inputClass}
                              value={owner.availabilityFrom}
                              onChange={(e) =>
                                updateOwner(index, {
                                  availabilityFrom: e.target.value,
                                })
                              }
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                              Erreichbar bis
                            </label>
                            <input
                              type="time"
                              className={inputClass}
                              value={owner.availabilityTo}
                              onChange={(e) =>
                                updateOwner(index, {
                                  availabilityTo: e.target.value,
                                })
                              }
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                              Mobil
                            </label>
                            <input
                              type="tel"
                              className={inputClass}
                              value={owner.mobile}
                              onChange={(e) =>
                                updateOwner(index, { mobile: e.target.value })
                              }
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                              E-Mail
                            </label>
                            <input
                              type="email"
                              className={inputClass}
                              value={owner.email}
                              onChange={(e) =>
                                updateOwner(index, { email: e.target.value })
                              }
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                              Eigentumsanteil (%)
                            </label>
                            <input
                              type="text"
                              inputMode="decimal"
                              className={inputClass}
                              placeholder="z. B. 25"
                              value={
                                owner.sharePercent !== "" &&
                                owner.sharePercent != null
                                  ? String(owner.sharePercent).replace(".", ",")
                                  : ""
                              }
                              onChange={(e) => {
                                const value = e.target.value.replace(",", ".");

                                if (
                                  value === "" ||
                                  /^\d{0,3}(\.\d{0,2})?$/.test(value)
                                ) {
                                  updateOwner(index, {
                                    sharePercent: value,
                                  });
                                }
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        owners: [...form.owners, emptyOwner()],
                      })
                    }
                    className="mt-4 rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
                  >
                    + Weiteren Eigentümer hinzufügen
                  </button>
                </section>

                {editingId && (
                  <section className="rounded-xl border border-gray-200 bg-white p-5">
                    <label className="mb-2 block text-sm font-semibold text-gray-800">
                      Immobilienbilder hochladen
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploadingImages}
                      onChange={(e) =>
                        uploadPropertyImages(editingId, e.target.files)
                      }
                      className={inputClass}
                    />
                    <p className="mt-2 text-xs text-gray-500">
                      Mehrere Bilder möglich, maximal 10 MB pro Bild.
                    </p>
                    {uploadingImages && (
                      <p className="mt-2 text-sm text-blue-600">
                        Bilder werden hochgeladen ...
                      </p>
                    )}
                    {properties
                      .find((property) => property.id === editingId)
                      ?.images?.length ? (
                      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {properties
                          .find((property) => property.id === editingId)
                          ?.images?.map((image) => (
                            <div
                              key={image.id}
                              className="overflow-hidden rounded-lg border"
                            >
                              <img
                                src={`/api/immobilienbilder/${image.id}`}
                                alt={image.altText || image.fileName}
                                className="h-32 w-full bg-gray-50 object-contain"
                              />
                              <p className="truncate px-2 py-1 text-xs text-gray-600">
                                {image.fileName}
                              </p>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <p className="mt-3 text-xs text-gray-500">
                        Noch keine Bilder hochgeladen.
                      </p>
                    )}
                  </section>
                )}
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setForm({ ...emptyForm, owners: [emptyOwner()] });
                    setError("");
                  }}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Abbrechen
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Wird gespeichert ..."
                    : editingId
                      ? "Änderungen speichern"
                      : "Immobilie speichern"}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:flex-row">
          <input
            type="search"
            className={inputClass}
            placeholder="Immobilie, Adresse oder Ort suchen ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className={`${inputClass} md:max-w-56`}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="Alle">Alle Status</option>
            {statuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-gray-900">
              Immobilienübersicht
            </h2>
            <span className="text-sm text-gray-500">
              {filteredProperties.length} Einträge
            </span>
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-gray-500">
              Immobilien werden geladen ...
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-medium text-gray-700">
                Keine Immobilien gefunden
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Lege eine neue Immobilie an oder passe deine Suche an.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Immobilie</th>
                    <th className="px-5 py-4 font-semibold">Typ</th>
                    <th className="px-5 py-4 font-semibold">Standort</th>
                    <th className="px-5 py-4 font-semibold">Preis</th>
                    <th className="px-5 py-4 font-semibold">Fläche</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Mitarbeiter</th>
                    <th className="px-5 py-4 font-semibold">Aktionen</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredProperties.map((property) => (
                    <tr key={property.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {property.title}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {property.street || "Keine Straße angegeben"}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {property.propertyType}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {[property.postalCode, property.city]
                          .filter(Boolean)
                          .join(" ") || "–"}
                      </td>
                      <td className="px-5 py-4 font-medium text-gray-900">
                        {formatPrice(property.price)}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {property.livingArea != null
                          ? `${property.livingArea} m²`
                          : "–"}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          aria-label={`Status von ${property.title} ändern`}
                          className={`rounded-full border-0 px-2.5 py-1 text-xs font-medium outline-none ${statusStyle(property.status)}`}
                          value={property.status}
                          onChange={(e) =>
                            changeStatus(property, e.target.value)
                          }
                        >
                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {getEmployeeName(property)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEditForm(property)}
                            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                          >
                            Bearbeiten
                          </button>
                          {isManager && (
                            <button
                              onClick={() => deleteProperty(property)}
                              className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                            >
                              Löschen
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
