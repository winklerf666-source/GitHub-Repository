"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode, CSSProperties } from "react";

type ContactType =
  | "Interessent"
  | "Interessentin"
  | "Eigentümer"
  | "Eigentümerin"
  | "Erbengemeinschaft"
  | "Eigentümergemeinschaft"
  | "Vermieter"
  | "Mieter"
  | "Kapitalanleger"
  | "Investor"
  | "Sonstige";

type Contact = {
  id: string;
  kind: "PERSON" | "CAPITAL_INVESTOR" | "INVESTOR" | "COMPANY";
  firstName: string;
  lastName: string;
  companyName: string;
  legalForm: string;
  salutation: string;
  title: string;
  dateOfBirth: string | null;
  type: ContactType;
  roles: string[];
  email: string;
  phone: string;
  street: string;
  houseNumber: string;
  postalCode: string;
  city: string;
  employee: string;
  notes: string;
  searchProfile: {
    financingChecked: string;
    financingInquiryWanted: boolean;
    equityUsed: boolean;
    equityAmount: string | null;
    householdSize: number | null;
    childrenCount: number | null;
    physicalLimitations: boolean;
    physicalLimitationsDetails: string;
    moveInTime: string | null;
    notes: string | null;
    propertyTypes: string[];
    locations: {
      id: string;
      city: string;
      radiusKm: number | null;
    }[];
    criteria: {
      propertyType: string;
      houseSubType: string | null;
      apartmentSubType: string | null;
      mixedUseSubType: string | null;
      commercialSubType: string | null;
      landType: string | null;
      landArea: string;
      landDevelopment: string | null;
      landBuildability: string[];
      landFeatures: string[];
      landLocation: string | null;
      landAccess: string | null;
      landRightOfWay: string | null;
      commercialUsableArea: string;
      commercialProductionArea: string;
      commercialStorageArea: string;
      commercialOffice: string;
      commercialAdministration: string;
      commercialMeetingRooms: string;
      commercialReception: string;
      commercialKitchen: string;
      commercialCanteen: string;
      commercialBreakRoom: string;
      commercialLounge: string;
      commercialToilets: string;
      commercialSocialRooms: string;
      commercialChangingRooms: string;
      commercialWashrooms: string;
      commercialShowers: string;
      commercialStorageRoom: string;
      commercialBasement: string;
      commercialServerRoom: string;
      commercialPassengerElevator: string;
      commercialFreightElevator: string;
      commercialLiftingPlatforms: string;
      commercialOutdoorStorage: string;
      commercialLoadingRamp: string;
      commercialGroundLevelDelivery: string;
      commercialRollerShutterDoors: string;
      commercialHeavyDutyFloor: string;
      commercialSalesArea: string;
      commercialShopWindow: string;
      commercialAirConditioning: string;
      commercialVentilation: string;
      commercialFiberOptic: string;
      commercialHighVoltage: string;
      commercialCompressedAir: string;
      commercialEmergencyPower: string;
      commercialPhotovoltaics: string;
      commercialColdRooms: string;
      commercialFreezerRooms: string;
      commercialFloorDrains: string;
      commercialOilSeparator: string;
      commercialGreaseSeparator: string;
      commercialSecuritySystem: string;
      commercialAlarmSystem: string;
      commercialVideoSurveillance: string;
      commercialSprinklerSystem: string;
      commercialFireProtection: string;
      commercialCrane: string;
      commercialBridgeCrane: string;
      commercialSwingCrane: string;
      socialRooms: string;
      separateToilets: string | null;
      storageArea: string | null;
      totalUsableArea: string | null;
      maxPrice: string | null;
      minLivingArea: string | null;
      maxLivingArea: string | null;
      rooms: number[];
      desiredLocations: string[];
      locationType: string | null;
      kindergarten: string;
      daycare: string;
      primarySchool: string;
      secondarySchools: string;
      garage: string;
      parkingSpace: string;
      carport: string;
      undergroundParking: string;
      duplexParking: string;
      parkingCount: string;
      balcony: string;
      terrace: string;
      fittedKitchen: string;
      elevator: string;
      basement: string;
      underfloorHeating: string;
      airConditioning: string;
      daylightBathroom: string;
      guestToilet: string;
      separateToilet: string;
      bathTubAndToilet: string;
      showerAndToilet: string;
      bathTubAndShower: string;
      secondBathroom: string;
      smartHome: string;
      electricShutters: string;
      intercom: string;
      videoIntercom: string;
      parquet: string;
      otherEquipment: string;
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
  } | null;
};

const employees = [
  "Nicht zugewiesen",
  "Geschäftsführung",
  "Mitarbeiter 1",
  "Mitarbeiter 2",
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

const emptyForm = {
  kind: "PERSON" as "PERSON" | "CAPITAL_INVESTOR" | "INVESTOR" | "COMPANY",
  firstName: "",
  lastName: "",
  companyName: "",
  legalForm: "",
  salutation: "",
  title: "",
  dateOfBirth: "",
  type: "Käufer" as ContactType,
  roles: [] as string[],
  email: "",
  phone: "",
  street: "",
  houseNumber: "",
  postalCode: "",
  city: "",
  employee: "Nicht zugewiesen",
  notes: "",
  financingChecked: "NO",
  financingInquiryWanted: false,
  equityUsed: false,
  equityAmount: "",
  householdSize: "",
  childrenCount: "",
  physicalLimitations: false,
  physicalLimitationsDetails: "",
  moveInTime: "",
  searchCities: [] as string[],
  searchRadius: "",
  propertyTypes: [] as string[],
};

/**
 * Formatiert den Immobilientyp für die kompakte Kontaktübersicht.
 */
function formatPropertySubType(value: string | null | undefined): string {
  if (!value) return "";

  const abbreviations: Record<string, string> = {
    Dachgeschosswohnung: "DG-Wohnung",
    Erdgeschosswohnung: "EG-Wohnung",
    Einfamilienhaus: "EFH",
    Zweifamilienhaus: "ZFH",
    Mehrfamilienhaus: "MFH",
    Doppelhaushälfte: "DHH",
  };

  return abbreviations[value] || value;
}

/**
 * Formatiert die Zimmerangaben.
 * Zwei aufeinanderfolgende Zimmerzahlen werden als Bereich dargestellt:
 * 3 und 4 werden zu "3–4 Zimmer".
 */
function formatRooms(rooms: number[] | null | undefined): string {
  if (!rooms || rooms.length === 0) return "";

  const sortedRooms = [...new Set(rooms)].sort((a, b) => a - b);

  if (sortedRooms.length === 2 && sortedRooms[1] === sortedRooms[0] + 1) {
    return `${sortedRooms[0]}–${sortedRooms[1]} Zimmer`;
  }

  return `${sortedRooms.join("/")} Zimmer`;
}

/**
 * Erstellt die kompakte Suchprofil-Anzeige eines Kontakts.
 */
function formatSearchProfileLine(
  contact: Contact,
  criterion: Contact["searchProfile"] extends infer P
    ? P extends { criteria: (infer C)[] }
      ? C
      : never
    : never
): string {
  const parts: string[] = [];

  const cities = contact.searchProfile?.locations
    ?.map((location) => location.city?.trim())
    .filter((city): city is string => Boolean(city));

  if (cities?.length) {
    parts.push([...new Set(cities)].join(", "));
  }

  const subType =
    criterion.houseSubType ||
    criterion.apartmentSubType ||
    criterion.mixedUseSubType ||
    criterion.commercialSubType ||
    criterion.landType;

  const propertyLabels: Record<string, string> = {
    APARTMENT: "Wohnung",
    HOUSE: "Haus",
    MIXED_USE: "Wohn- und Geschäftshaus",
    COMMERCIAL: "Gewerbe",
    AGRICULTURAL: "Landwirtschaft",
    LAND: "Grundstück",
    OTHER: "Sonstige",
  };

  const propertyLabel = subType
    ? formatPropertySubType(subType)
    : propertyLabels[criterion.propertyType] || criterion.propertyType;

  if (propertyLabel) {
    parts.push(propertyLabel);
  }

  const rooms = formatRooms(criterion.rooms);

  if (rooms) {
    parts.push(rooms);
  }

  if (criterion.maxPrice) {
    const price = Number(criterion.maxPrice);

    if (Number.isFinite(price)) {
      parts.push(`${price.toLocaleString("de-DE")} €`);
    }
  }

  return parts.join(" · ");
}

export default function ContactClient() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState("");
  const [propertyTypeFilter, setPropertyTypeFilter] = useState("");
  const [roomsFilter, setRoomsFilter] = useState("");
  const [priceFilter, setPriceFilter] = useState("");
  const [filter, setFilter] = useState("Alle");
  const [showForm, setShowForm] = useState(false);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const [searchCriteria, setSearchCriteria] = useState<
    Record<
      string,
      {
        maxPrice: string;
        minLivingArea: string;
        maxLivingArea: string;
        rooms: number[];
        desiredLocations: string[];
        houseSubType: string;
        apartmentSubType: string;
        mixedUseSubType: string;
        commercialSubType: string;
        commercialUsableArea: string;
        commercialProductionArea: string;
        commercialStorageArea: string;
        landType: string;
        landArea: string;
        landDevelopment: string;
        landBuildability: string[];
        landFeatures: string[];
        landLocation: string[];
        landAccess: string;
        landRightOfWay: string;
        commercialOffice: string;
        commercialAdministration: string;
        commercialMeetingRooms: string;
        commercialReception: string;
        commercialKitchen: string;
        commercialCanteen: string;
        commercialBreakRoom: string;
        commercialLounge: string;
        commercialChangingRooms: string;
        commercialToilets: string;
        commercialWashrooms: string;
        commercialShowers: string;
        commercialSocialRooms: string;
        commercialStorageRoom: string;
        commercialBasement: string;
        commercialServerRoom: string;
        commercialPassengerElevator: string;
        commercialFreightElevator: string;
        commercialLiftingPlatforms: string;
        commercialOutdoorStorage: string;
        commercialLoadingRamp: string;
        commercialGroundLevelDelivery: string;
        commercialRollerShutterDoors: string;
        commercialHeavyDutyFloor: string;
        commercialSalesArea: string;
        commercialShopWindow: string;
        commercialAirConditioning: string;
        commercialVentilation: string;
        commercialFiberOptic: string;
        commercialHighVoltage: string;
        commercialCompressedAir: string;
        commercialEmergencyPower: string;
        commercialPhotovoltaics: string;
        commercialColdRooms: string;
        commercialFreezerRooms: string;
        commercialFloorDrains: string;
        commercialOilSeparator: string;
        commercialGreaseSeparator: string;
        commercialSecuritySystem: string;
        commercialAlarmSystem: string;
        commercialVideoSurveillance: string;
        commercialSprinklerSystem: string;
        commercialFireProtection: string;
        commercialCrane: string;
        commercialBridgeCrane: string;
        commercialSwingCrane: string;
        locationType: string;
        kindergarten: string;
        daycare: string;
        primarySchool: string;
        secondarySchools: string;
        garage: string;
        parkingSpace: string;
        carport: string;
        undergroundParking: string;
        duplexParking: string;
        parkingCount: string;
        otherEquipment: string;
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
        socialRooms: string;
        separateToilets: string | null;
        storageArea: string | null;
        totalUsableArea: string | null;
      }
    >
  >({});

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

  const roleOptions = [
    { value: "INTERESTED", label: "Interessent" },
    { value: "INTERESTED_FEMALE", label: "Interessentin" },
    { value: "OWNER", label: "Eigentümer" },
    { value: "OWNER_FEMALE", label: "Eigentümerin" },
    { value: "HEIR_COMMUNITY", label: "Erbengemeinschaft" },
    { value: "OWNERS_ASSOCIATION", label: "Eigentümergemeinschaft" },
    { value: "LANDLORD", label: "Vermieter" },
    { value: "TENANT", label: "Mieter" },
    { value: "CAPITAL_INVESTOR", label: "Kapitalanleger" },
    { value: "INVESTOR", label: "Investor" },
    { value: "OTHER", label: "Sonstige" },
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
        filter === "Alle" || contact.roles.includes(filter);

      const criteria = contact.searchProfile?.criteria ?? [];

      const matchesProperty =
        (!propertyTypeFilter && !roomsFilter && !priceFilter) ||
        criteria.some(
          (item) =>
            (!propertyTypeFilter ||
              item.propertyType === propertyTypeFilter) &&
            (!roomsFilter ||
              item.rooms.length === 0 ||
              item.rooms.includes(Number(roomsFilter))) &&
            (!priceFilter ||
              item.maxPrice === null ||
              Number(item.maxPrice) >= Number(priceFilter))
        );

      return matchesSearch && matchesFilter && matchesProperty;
    });
  }, [
    contacts,
    search,
    filter,
    propertyTypeFilter,
    roomsFilter,
    priceFilter,
  ]);

  async function addContact(event: FormEvent<HTMLFormElement>) {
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
          searchCriteria,
          ...(editingContactId ? { id: editingContactId } : {}),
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
      setSearchCriteria({});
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

  function updateSearchCriteria(
    propertyType: string,
    field: string,
    value: string | number[] | string[]
  ) {
    setSearchCriteria((current) => ({
      ...current,
      [propertyType]: {
        maxPrice: "",
        minLivingArea: "",
        maxLivingArea: "",
        rooms: [],
        desiredLocations: [],
        houseSubType: "",
        apartmentSubType: "",
        mixedUseSubType: "",
        commercialSubType: "",
        commercialUsableArea: "",
        commercialProductionArea: "",
        commercialStorageArea: "",
        commercialOffice: "ANY",
        commercialAdministration: "ANY",
        commercialMeetingRooms: "ANY",
        commercialReception: "ANY",
        commercialKitchen: "ANY",
        commercialCanteen: "ANY",
        commercialBreakRoom: "ANY",
        commercialLounge: "ANY",
        commercialChangingRooms: "ANY",
        commercialToilets: "ANY",
        commercialWashrooms: "ANY",
        commercialShowers: "ANY",
        commercialSocialRooms: "ANY",
        commercialStorageRoom: "ANY",
        commercialBasement: "ANY",
        commercialServerRoom: "ANY",
        commercialPassengerElevator: "ANY",
        commercialFreightElevator: "ANY",
        commercialLiftingPlatforms: "ANY",
        commercialOutdoorStorage: "ANY",
        commercialLoadingRamp: "ANY",
        commercialGroundLevelDelivery: "ANY",
        commercialRollerShutterDoors: "ANY",
        commercialHeavyDutyFloor: "ANY",
        commercialSalesArea: "ANY",
        commercialShopWindow: "ANY",
        commercialAirConditioning: "ANY",
        commercialVentilation: "ANY",
        commercialFiberOptic: "ANY",
        commercialHighVoltage: "ANY",
        commercialCompressedAir: "ANY",
        commercialEmergencyPower: "ANY",
        commercialPhotovoltaics: "ANY",
        commercialColdRooms: "ANY",
        commercialFreezerRooms: "ANY",
        commercialFloorDrains: "ANY",
        commercialOilSeparator: "ANY",
        commercialGreaseSeparator: "ANY",
        commercialSecuritySystem: "ANY",
        commercialAlarmSystem: "ANY",
        commercialVideoSurveillance: "ANY",
        commercialSprinklerSystem: "ANY",
        commercialFireProtection: "ANY",
        commercialCrane: "ANY",
        commercialBridgeCrane: "ANY",
        commercialSwingCrane: "ANY",
        socialRooms: "ANY",
        separateToilets: "",
        storageArea: "",
        totalUsableArea: "",
        locationType: "",
        kindergarten: "ANY",
        daycare: "ANY",
        primarySchool: "ANY",
        secondarySchools: "ANY",
        garage: "ANY",
        parkingSpace: "ANY",
        carport: "ANY",
        undergroundParking: "ANY",
        duplexParking: "ANY",
        parkingCount: "",
        balcony: "ANY",
        terrace: "ANY",
        fittedKitchen: "ANY",
        elevator: "ANY",
        basement: "ANY",
        underfloorHeating: "ANY",
        airConditioning: "ANY",
        daylightBathroom: "ANY",
        guestToilet: "ANY",
        separateToilet: "ANY",
        bathTubAndToilet: "ANY",
        showerAndToilet: "ANY",
        bathTubAndShower: "ANY",
        secondBathroom: "ANY",
        smartHome: "ANY",
        electricShutters: "ANY",
        intercom: "ANY",
        videoIntercom: "ANY",
        parquet: "ANY",
        otherEquipment: "",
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
      roles: contact.roles || [],
      email: contact.email || "",
      phone: contact.phone || "",
      street: contact.street || "",
      houseNumber: contact.houseNumber || "",
      postalCode: contact.postalCode || "",
      city: contact.city || "",
      employee: contact.employee || "Nicht zugewiesen",
      notes: contact.notes || "",
      financingChecked: contact.searchProfile?.financingChecked || "PENDING",
      financingInquiryWanted:
        contact.searchProfile?.financingInquiryWanted || false,
      equityUsed: contact.searchProfile?.equityUsed || false,
      equityAmount: contact.searchProfile?.equityAmount || "",
      householdSize:
        contact.searchProfile?.householdSize?.toString() || "",
      childrenCount:
        contact.searchProfile?.childrenCount?.toString() || "",
      physicalLimitations:
        contact.searchProfile?.physicalLimitations ?? false,
      physicalLimitationsDetails:
        contact.searchProfile?.physicalLimitationsDetails || "",
      moveInTime: contact.searchProfile?.moveInTime || "",
      searchCities:
        contact.searchProfile?.locations?.map((location) => location.city) ||
        [],
      searchRadius:
        contact.searchProfile?.locations?.[0]?.radiusKm?.toString() || "",
      propertyTypes: contact.searchProfile?.propertyTypes || [],
    });

    setSearchCriteria(
      Object.fromEntries(
        (contact.searchProfile?.criteria ?? []).map((item) => [
          item.propertyType,
          {
            maxPrice: item.maxPrice || "",
            minLivingArea: item.minLivingArea || "",
            maxLivingArea: item.maxLivingArea || "",
            rooms: item.rooms || [],
            desiredLocations: item.desiredLocations || [],
            houseSubType: item.houseSubType || "",
            apartmentSubType: item.apartmentSubType || "",
            mixedUseSubType: item.mixedUseSubType || "",
            commercialSubType: item.commercialSubType || "",
            commercialUsableArea:
              item.commercialUsableArea?.toString() || "",
            commercialProductionArea:
              item.commercialProductionArea?.toString() || "",
            commercialStorageArea:
              item.commercialStorageArea?.toString() || "",
            landType: item.landType || "",
            landArea: item.landArea?.toString() || "",
            landDevelopment: item.landDevelopment || "",
            landBuildability: item.landBuildability || [],
            landFeatures: item.landFeatures || [],
            landLocation: item.landLocation || [],
            landAccess: item.landAccess || "",
            landRightOfWay: item.landRightOfWay || "",
            commercialOffice: item.commercialOffice || "ANY",
            commercialAdministration:
              item.commercialAdministration || "ANY",
            commercialMeetingRooms: item.commercialMeetingRooms || "ANY",
            commercialReception: item.commercialReception || "ANY",
            commercialKitchen: item.commercialKitchen || "ANY",
            commercialCanteen: item.commercialCanteen || "ANY",
            commercialBreakRoom: item.commercialBreakRoom || "ANY",
            commercialLounge: item.commercialLounge || "ANY",
            commercialChangingRooms:
              item.commercialChangingRooms || "ANY",
            commercialToilets: item.commercialToilets || "ANY",
            commercialWashrooms: item.commercialWashrooms || "ANY",
            commercialShowers: item.commercialShowers || "ANY",
            commercialSocialRooms: item.commercialSocialRooms || "ANY",
            commercialStorageRoom: item.commercialStorageRoom || "ANY",
            commercialBasement: item.commercialBasement || "ANY",
            commercialServerRoom: item.commercialServerRoom || "ANY",
            commercialPassengerElevator:
              item.commercialPassengerElevator || "ANY",
            commercialFreightElevator:
              item.commercialFreightElevator || "ANY",
            commercialLiftingPlatforms:
              item.commercialLiftingPlatforms || "ANY",
            commercialOutdoorStorage:
              item.commercialOutdoorStorage || "ANY",
            commercialLoadingRamp: item.commercialLoadingRamp || "ANY",
            commercialGroundLevelDelivery:
              item.commercialGroundLevelDelivery || "ANY",
            commercialRollerShutterDoors:
              item.commercialRollerShutterDoors || "ANY",
            commercialHeavyDutyFloor:
              item.commercialHeavyDutyFloor || "ANY",
            commercialSalesArea: item.commercialSalesArea || "ANY",
            commercialShopWindow: item.commercialShopWindow || "ANY",
            commercialAirConditioning:
              item.commercialAirConditioning || "ANY",
            commercialVentilation: item.commercialVentilation || "ANY",
            commercialFiberOptic: item.commercialFiberOptic || "ANY",
            commercialHighVoltage: item.commercialHighVoltage || "ANY",
            commercialCompressedAir: item.commercialCompressedAir || "ANY",
            commercialEmergencyPower:
              item.commercialEmergencyPower || "ANY",
            commercialPhotovoltaics: item.commercialPhotovoltaics || "ANY",
            commercialColdRooms: item.commercialColdRooms || "ANY",
            commercialFreezerRooms: item.commercialFreezerRooms || "ANY",
            commercialFloorDrains: item.commercialFloorDrains || "ANY",
            commercialOilSeparator: item.commercialOilSeparator || "ANY",
            commercialGreaseSeparator:
              item.commercialGreaseSeparator || "ANY",
            commercialSecuritySystem:
              item.commercialSecuritySystem || "ANY",
            commercialAlarmSystem: item.commercialAlarmSystem || "ANY",
            commercialVideoSurveillance:
              item.commercialVideoSurveillance || "ANY",
            commercialSprinklerSystem:
              item.commercialSprinklerSystem || "ANY",
            commercialFireProtection:
              item.commercialFireProtection || "ANY",
            commercialCrane: item.commercialCrane || "ANY",
            commercialBridgeCrane: item.commercialBridgeCrane || "ANY",
            commercialSwingCrane: item.commercialSwingCrane || "ANY",
            socialRooms: item.socialRooms || "ANY",
            separateToilets: item.separateToilets || "",
            storageArea: item.storageArea || "",
            totalUsableArea: item.totalUsableArea || "",
            locationType: item.locationType || "",
            kindergarten: item.kindergarten || "ANY",
            daycare: item.daycare || "ANY",
            primarySchool: item.primarySchool || "ANY",
            secondarySchools: item.secondarySchools || "ANY",
            garage: item.garage || "ANY",
            parkingSpace: item.parkingSpace || "ANY",
            carport: item.carport || "ANY",
            undergroundParking: item.undergroundParking || "ANY",
            duplexParking: item.duplexParking || "ANY",
            parkingCount: item.parkingCount?.toString() || "",
            balcony: item.balcony || "ANY",
            terrace: item.terrace || "ANY",
            fittedKitchen: item.fittedKitchen || "ANY",
            elevator: item.elevator || "ANY",
            basement: item.basement || "ANY",
            underfloorHeating: item.underfloorHeating || "ANY",
            airConditioning: item.airConditioning || "ANY",
            daylightBathroom: item.daylightBathroom || "ANY",
            guestToilet: item.guestToilet || "ANY",
            separateToilet: item.separateToilet || "ANY",
            bathTubAndToilet: item.bathTubAndToilet || "ANY",
            showerAndToilet: item.showerAndToilet || "ANY",
            bathTubAndShower: item.bathTubAndShower || "ANY",
            secondBathroom: item.secondBathroom || "ANY",
            smartHome: item.smartHome || "ANY",
            electricShutters: item.electricShutters || "ANY",
            intercom: item.intercom || "ANY",
            videoIntercom: item.videoIntercom || "ANY",
            parquet: item.parquet || "ANY",
            otherEquipment: item.otherEquipment || "",
            barrierFree: item.barrierFree || "ANY",
            publicTransport: item.publicTransport || "ANY",
            convenientTraffic: item.convenientTraffic || "ANY",
            garden: item.garden || "ANY",
            playground: item.playground || "ANY",
            leisureActivities: item.leisureActivities || "ANY",
            doctors: item.doctors || "ANY",
            pharmacies: item.pharmacies || "ANY",
            dailyNeeds: item.dailyNeeds || "ANY",
          },
        ])
      ) as typeof searchCriteria
    );

    setEditingContactId(contact.id);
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

        {!showForm && (
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => {
                setError("");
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
          label="Interessenten"
          value={
            contacts.filter((c) =>
              c.roles.some((role) =>
                ["INTERESTED", "INTERESTED_FEMALE"].includes(role)
              )
            ).length
          }
        />

        <Stat
          label="Eigentümer"
          value={
            contacts.filter((c) =>
              c.roles.some((role) =>
                [
                  "OWNER",
                  "OWNER_FEMALE",
                  "HEIR_COMMUNITY",
                  "OWNERS_ASSOCIATION",
                ].includes(role)
              )
            ).length
          }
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

      {error && <div style={styles.error}>{error}</div>}

      {showForm && (
        <form onSubmit={addContact} style={styles.form}>
          <h2 style={styles.sectionHeading}>
            {editingContactId
              ? "Kontakt bearbeiten"
              : "Neuen Kontakt anlegen"}
          </h2>

          <div
            style={{
              gridColumn: "1 / -1",
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              padding: "20px",
            }}
          >
            <h3
              style={{
                margin: "0 0 16px",
                fontSize: "16px",
                fontWeight: 600,
                color: "#1f2937",
              }}
            >
              Kontaktdaten
            </h3>

            <div style={styles.formGrid}>
              <Field label="Kontakt ist">
                <select
                  value={form.kind}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      kind: e.target.value as
                        | "PERSON"
                        | "CAPITAL_INVESTOR"
                        | "INVESTOR"
                        | "COMPANY",
                    })
                  }
                  style={styles.input}
                >
                  <option value="PERSON">Privatperson</option>
                  <option value="CAPITAL_INVESTOR">Kapitalanleger</option>
                  <option value="INVESTOR">Investor</option>
                  <option value="COMPANY">Unternehmen</option>
                </select>
              </Field>

              {form.kind !== "COMPANY" ? (
                <>
                  <Field label="Anrede">
                    <select
                      value={form.salutation}
                      onChange={(e) =>
                        setForm({ ...form, salutation: e.target.value })
                      }
                      style={styles.input}
                    >
                      <option value="">Auswahl</option>
                      <option value="Herr">Herr</option>
                      <option value="Frau">Frau</option>
                      <option value="Divers">Divers</option>
                    </select>
                  </Field>

                  <Field label="Titel">
                    <select
                      value={form.title}
                      onChange={(e) =>
                        setForm({ ...form, title: e.target.value })
                      }
                      style={styles.input}
                    >
                      <option value="">Auswahl</option>
                      <option value="Dr.">Dr.</option>
                      <option value="Prof.">Prof.</option>
                      <option value="Prof. Dr.">Prof. Dr.</option>
                      <option value="Dr. Dr.">Dr. Dr.</option>
                      <option value="Dipl.-Ing.">Dipl.-Ing.</option>
                    </select>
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
                </>
              )}

              <Field label="Straße">
                <input
                  value={form.street}
                  onChange={(e) =>
                    setForm({ ...form, street: e.target.value })
                  }
                  style={styles.input}
                />
              </Field>

              <Field label="Hausnummer">
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.houseNumber}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      houseNumber: e.target.value.replace(/\D/g, ""),
                    })
                  }
                  style={styles.input}
                />
              </Field>

              <Field label="Postleitzahl">
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.postalCode}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      postalCode: e.target.value.replace(/\D/g, ""),
                    })
                  }
                  style={styles.input}
                />
              </Field>

              <Field label="Wohnort">
                <input
                  value={form.city}
                  onChange={(e) =>
                    setForm({ ...form, city: e.target.value })
                  }
                  style={styles.input}
                />
              </Field>

              <Field label="Telefon">
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value })
                  }
                  style={styles.input}
                />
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

              <Field label="Status">
                <details style={{ position: "relative" }}>
                  <summary
                    style={{
                      ...styles.input,
                      cursor: "pointer",
                      listStyle: "none",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <span>
                      {form.roles.length > 0
                        ? `${form.roles.length} ausgewählt`
                        : "Auswahl"}
                    </span>
                    <span>▾</span>
                  </summary>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr",
                      gap: "12px",
                      padding: "14px",
                      border: "1px solid #ddd",
                      borderRadius: "8px",
                      marginTop: "5px",
                      background: "#fff",
                    }}
                  >
                    {roleOptions.map((role) => (
                      <label
                        key={role.value}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "9px",
                          fontSize: "15px",
                          cursor: "pointer",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={form.roles.includes(role.value)}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              roles: e.target.checked
                                ? [...form.roles, role.value]
                                : form.roles.filter(
                                    (item) => item !== role.value
                                  ),
                            })
                          }
                        />
                        {role.label}
                      </label>
                    ))}
                  </div>
                </details>
              </Field>
            </div>
          </div>

          {form.roles.length > 0 && (
            <>
              {form.roles.some((role) =>
                [
                  "INTERESTED",
                  "INTERESTED_FEMALE",
                  "CAPITAL_INVESTOR",
                  "INVESTOR",
                ].includes(role)
              ) && (
                <>
                  <div
                    style={{
                      gridColumn: "1 / -1",
                      border: "1px solid #e5e7eb",
                      borderRadius: "12px",
                      padding: "20px",
                    }}
                  >
                    <h3
                      style={{
                        ...styles.sectionHeading,
                        gridColumn: "1 / -1",
                        width: "100%",
                      }}
                    >
                      Suchprofil
                    </h3>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
                        gap: 16,
                        marginBottom: 16,
                      }}
                    >
                      <Field label="Immobilie">
                        <details style={{ position: "relative" }}>
                          <summary
                            style={{
                              ...styles.input,
                              cursor: "pointer",
                              listStyle: "none",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                            }}
                          >
                            <span>
                              {form.propertyTypes.length > 0
                                ? `${form.propertyTypes.length} ausgewählt`
                                : "Auswahl"}
                            </span>
                            <span>▾</span>
                          </summary>

                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr",
                              gap: "12px",
                              padding: "14px",
                              border: "1px solid #ddd",
                              borderRadius: "8px",
                              marginTop: "5px",
                              background: "#fff",
                            }}
                          >
                            {[
                              { value: "APARTMENT", label: "Wohnung" },
                              { value: "HOUSE", label: "Haus" },
                              {
                                value: "MIXED_USE",
                                label: "Wohn- und Geschäftshaus",
                              },
                              { value: "COMMERCIAL", label: "Gewerbe" },
                              { value: "LAND", label: "Grundstück" },
                            ].map((item) => (
                              <label
                                key={item.value}
                                style={{
                                  display: "flex",
                                  alignItems: "flex-start",
                                  gap: "9px",
                                  fontSize: "15px",
                                  lineHeight: "1.4",
                                  cursor: "pointer",
                                  minWidth: 0,
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={form.propertyTypes.includes(
                                    item.value
                                  )}
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      propertyTypes: e.target.checked
                                        ? [...form.propertyTypes, item.value]
                                        : form.propertyTypes.filter(
                                            (value) => value !== item.value
                                          ),
                                    })
                                  }
                                  style={{
                                    flexShrink: 0,
                                    marginTop: "3px",
                                  }}
                                />
                                <span
                                  style={{
                                    minWidth: 0,
                                    overflowWrap: "break-word",
                                  }}
                                >
                                  {item.label}
                                </span>
                              </label>
                            ))}
                          </div>
                        </details>
                      </Field>

                      <Field label="Orte">
                        <input
                          type="text"
                          placeholder="z. B. Fellbach, Waiblingen, Remseck"
                          value={form.searchCities.join(", ")}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              searchCities: e.target.value
                                .split(",")
                                .map((city) => city.trim())
                                .filter(Boolean),
                            })
                          }
                          style={styles.input}
                        />
                      </Field>
                    </div>

                    {form.propertyTypes.map((propertyType) => (
                      <div
                        key={propertyType}
                        style={{
                          gridColumn: "1 / -1",
                          border: "1px solid #ddd",
                          borderRadius: "10px",
                          padding: "16px",
                          marginTop: "12px",
                        }}
                      >
                        <h4 style={styles.sectionHeading}>
                          {propertyType === "APARTMENT"
                            ? "Wohnung"
                            : propertyType === "HOUSE"
                              ? "Haus"
                              : propertyType === "MIXED_USE"
                                ? "Wohn- und Geschäftshaus"
                                : propertyType === "COMMERCIAL"
                                  ? "Gewerbe"
                                  : propertyType === "LAND"
                                    ? "Grundstück"
                                    : ""}
                        </h4>

                        <div style={styles.formGrid}>
                          <Field label="Kaufpreis bis (€)">
                            <select
                              value={
                                searchCriteria[propertyType]?.maxPrice || ""
                              }
                              onChange={(e) =>
                                updateSearchCriteria(
                                  propertyType,
                                  "maxPrice",
                                  e.target.value
                                )
                              }
                              style={styles.input}
                            >
                              <option value="">Auswahl</option>
                              {Array.from(
                                { length: 200 },
                                (_, i) => (i + 1) * 50000
                              ).map((price) => (
                                <option key={price} value={String(price)}>
                                  {price.toLocaleString("de-DE")} €
                                </option>
                              ))}
                            </select>
                          </Field>

                          {propertyType === "APARTMENT" && (
                            <Field label="Wohnungstyp">
                              <select
                                value={
                                  searchCriteria[propertyType]
                                    ?.apartmentSubType || ""
                                }
                                onChange={(e) =>
                                  updateSearchCriteria(
                                    propertyType,
                                    "apartmentSubType",
                                    e.target.value
                                  )
                                }
                                style={styles.input}
                              >
                                <option value="">Auswahl</option>
                                {apartmentSubTypes.map((subType) => (
                                  <option key={subType} value={subType}>
                                    {subType}
                                  </option>
                                ))}
                              </select>
                            </Field>
                          )}

                          {propertyType === "HOUSE" && (
                            <Field label="Haustyp">
                              <select
                                value={
                                  searchCriteria[propertyType]?.houseSubType ||
                                  ""
                                }
                                onChange={(e) =>
                                  updateSearchCriteria(
                                    propertyType,
                                    "houseSubType",
                                    e.target.value
                                  )
                                }
                                style={styles.input}
                              >
                                <option value="">Auswahl</option>
                                {houseSubTypes.map((subType) => (
                                  <option key={subType} value={subType}>
                                    {subType}
                                  </option>
                                ))}
                              </select>
                            </Field>
                          )}

                          {propertyType === "MIXED_USE" && (
                            <Field label="Mischnutzungstyp">
                              <select
                                value={
                                  searchCriteria[propertyType]
                                    ?.mixedUseSubType || ""
                                }
                                onChange={(e) =>
                                  updateSearchCriteria(
                                    propertyType,
                                    "mixedUseSubType",
                                    e.target.value
                                  )
                                }
                                style={styles.input}
                              >
                                <option value="">Auswahl</option>
                                <option value="Wohn- und Geschäftshaus">
                                  Wohn- und Geschäftshaus
                                </option>
                                <option value="Mehrfamilienhaus mit Gewerbeanteil">
                                  Mehrfamilienhaus mit Gewerbeanteil
                                </option>
                                <option value="Wohn- und Bürogebäude">
                                  Wohn- und Bürogebäude
                                </option>
                                <option value="Wohn- und Gastronomiegebäude">
                                  Wohn- und Gastronomiegebäude
                                </option>
                                <option value="Wohn- und Hotelgebäude">
                                  Wohn- und Hotelgebäude
                                </option>
                                <option value="Wohn- und Geschäftshaus mit Ladengeschäft">
                                  Wohn- und Geschäftshaus mit Ladengeschäft
                                </option>
                                <option value="Wohn- und Einzelhandelsgebäude">
                                  Wohn- und Einzelhandelsgebäude
                                </option>
                                <option value="Sonstige Mischnutzung">
                                  Sonstige Mischnutzung
                                </option>
                              </select>
                            </Field>
                          )}

                          {propertyType === "COMMERCIAL" && (
                            <>
                              <Field label="Gewerbetyp">
                                <select
                                  value={
                                    searchCriteria[propertyType]
                                      ?.commercialSubType || ""
                                  }
                                  onChange={(e) =>
                                    updateSearchCriteria(
                                      propertyType,
                                      "commercialSubType",
                                      e.target.value
                                    )
                                  }
                                  style={styles.input}
                                >
                                  <option value="">Auswahl</option>
                                  {[
                                    "Büro",
                                    "Praxis",
                                    "Ladenlokal",
                                    "Einzelhandel",
                                    "Gastronomie",
                                    "Hotel",
                                    "Pension",
                                    "Lager",
                                    "Logistik",
                                    "Produktionsgebäude",
                                    "Industriegebäude",
                                    "Werkstatt",
                                    "Sonstige Gewerbeimmobilie",
                                  ].map((item) => (
                                    <option key={item} value={item}>
                                      {item}
                                    </option>
                                  ))}
                                </select>
                              </Field>

                              <Field label="Lage">
                                <details>
                                  <summary
                                    style={{
                                      ...styles.input,
                                      cursor: "pointer",
                                      listStyle: "none",
                                    }}
                                  >
                                    Lage auswählen
                                  </summary>
                                  <div
                                    style={{
                                      padding: 12,
                                      border: "1px solid #ddd",
                                      borderRadius: 8,
                                    }}
                                  >
                                    {[
                                      "Zentrale Lage",
                                      "Randlage",
                                      "Industriegebiet",
                                    ].map((location) => (
                                      <label
                                        key={location}
                                        style={{
                                          display: "block",
                                          marginBottom: 8,
                                        }}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={(
                                            searchCriteria[propertyType]
                                              ?.desiredLocations || []
                                          ).includes(location)}
                                          onChange={(e) => {
                                            const current =
                                              searchCriteria[propertyType]
                                                ?.desiredLocations || [];

                                            updateSearchCriteria(
                                              propertyType,
                                              "desiredLocations",
                                              e.target.checked
                                                ? [...current, location]
                                                : current.filter(
                                                    (item) => item !== location
                                                  )
                                            );
                                          }}
                                        />
                                        {" "}
                                        {location}
                                      </label>
                                    ))}
                                  </div>
                                </details>
                              </Field>

                              <Field label="Büroräume">
                                <details>
                                  <summary
                                    style={{
                                      ...styles.input,
                                      cursor: "pointer",
                                      listStyle: "none",
                                    }}
                                  >
                                    Auswählen
                                  </summary>
                                  <div
                                    style={{
                                      padding: 12,
                                      border: "1px solid #ddd",
                                      borderRadius: 8,
                                      display: "grid",
                                      gridTemplateColumns: "1fr",
                                      gap: 8,
                                      maxHeight: 240,
                                      overflowY: "auto",
                                    }}
                                  >
                                    {Array.from(
                                      { length: 50 },
                                      (_, i) => i + 1
                                    ).map((rooms) => (
                                      <label key={rooms}>
                                        <input
                                          type="checkbox"
                                          checked={(
                                            searchCriteria[propertyType]
                                              ?.rooms || []
                                          ).includes(rooms)}
                                          onChange={(e) => {
                                            const current =
                                              searchCriteria[propertyType]
                                                ?.rooms || [];

                                            updateSearchCriteria(
                                              propertyType,
                                              "rooms",
                                              e.target.checked
                                                ? [...current, rooms]
                                                : current.filter(
                                                    (item) => item !== rooms
                                                  )
                                            );
                                          }}
                                        />
                                        {" "}
                                        {rooms} Büroräume
                                      </label>
                                    ))}
                                  </div>
                                </details>
                              </Field>

                              <Field label="Sozialräume">
                                <details>
                                  <summary
                                    style={{
                                      ...styles.input,
                                      cursor: "pointer",
                                      listStyle: "none",
                                    }}
                                  >
                                    Auswahl
                                  </summary>
                                  <div
                                    style={{
                                      padding: 12,
                                      border: "1px solid #ddd",
                                      borderRadius: 8,
                                    }}
                                  >
                                    {[
                                      ["commercialBreakRoom", "Pausenraum"],
                                      ["commercialLounge", "Aufenthaltsraum"],
                                      [
                                        "commercialChangingRooms",
                                        "Umkleideraum",
                                      ],
                                      ["commercialToilets", "Toiletten"],
                                      ["commercialWashrooms", "Waschraum"],
                                      ["commercialShowers", "Dusche"],
                                    ].map(([field, label]) => (
                                      <label
                                        key={field}
                                        style={{
                                          display: "block",
                                          marginBottom: 8,
                                        }}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={
                                            searchCriteria[propertyType]?.[
                                              field
                                            ] === "YES"
                                          }
                                          onChange={(e) =>
                                            updateSearchCriteria(
                                              propertyType,
                                              field,
                                              e.target.checked ? "YES" : "ANY"
                                            )
                                          }
                                        />
                                        {" "}
                                        {label}
                                      </label>
                                    ))}
                                  </div>
                                </details>
                              </Field>

                              <Field label="Nutzfläche (m²)">
                                <input
                                  type="number"
                                  min="0"
                                  value={
                                    searchCriteria[propertyType]
                                      ?.commercialUsableArea || ""
                                  }
                                  onChange={(e) =>
                                    updateSearchCriteria(
                                      propertyType,
                                      "commercialUsableArea",
                                      e.target.value
                                    )
                                  }
                                  style={styles.input}
                                />
                              </Field>

                              <Field label="Produktionsfläche (m²)">
                                <input
                                  type="number"
                                  min="0"
                                  value={
                                    searchCriteria[propertyType]
                                      ?.commercialProductionArea || ""
                                  }
                                  onChange={(e) =>
                                    updateSearchCriteria(
                                      propertyType,
                                      "commercialProductionArea",
                                      e.target.value
                                    )
                                  }
                                  style={styles.input}
                                />
                              </Field>

                              <Field label="Lagerfläche (m²)">
                                <input
                                  type="number"
                                  min="0"
                                  value={
                                    searchCriteria[propertyType]
                                      ?.commercialStorageArea || ""
                                  }
                                  onChange={(e) =>
                                    updateSearchCriteria(
                                      propertyType,
                                      "commercialStorageArea",
                                      e.target.value
                                    )
                                  }
                                  style={styles.input}
                                />
                              </Field>

                              <Field label="Parkmöglichkeiten">
                                <details>
                                  <summary
                                    style={{
                                      ...styles.input,
                                      cursor: "pointer",
                                      listStyle: "none",
                                    }}
                                  >
                                    Auswahl
                                  </summary>
                                  <div
                                    style={{
                                      padding: 12,
                                      border: "1px solid #ddd",
                                      borderRadius: 8,
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: 12,
                                    }}
                                  >
                                    {[
                                      ["garage", "Garage"],
                                      ["parkingSpace", "Stellplatz"],
                                      ["carport", "Carport"],
                                      [
                                        "undergroundParking",
                                        "Tiefgarage",
                                      ],
                                      [
                                        "duplexParking",
                                        "Duplex-Stellplatz",
                                      ],
                                    ].map(([field, label]) => (
                                      <label key={field}>
                                        <input
                                          type="checkbox"
                                          checked={
                                            searchCriteria[propertyType]?.[
                                              field
                                            ] === "YES"
                                          }
                                          onChange={(e) =>
                                            updateSearchCriteria(
                                              propertyType,
                                              field,
                                              e.target.checked ? "YES" : "ANY"
                                            )
                                          }
                                        />
                                        {" "}
                                        {label}
                                      </label>
                                    ))}
                                  </div>
                                </details>
                              </Field>

                              <Field label="Anzahl Stellplätze">
                                <input
                                  type="number"
                                  min="0"
                                  step="1"
                                  value={
                                    searchCriteria[propertyType]?.parkingCount ||
                                    ""
                                  }
                                  onChange={(e) =>
                                    updateSearchCriteria(
                                      propertyType,
                                      "parkingCount",
                                      e.target.value
                                    )
                                  }
                                  style={styles.input}
                                />
                              </Field>

                              <Field label="Ausstattung">
                                <details>
                                  <summary
                                    style={{
                                      ...styles.input,
                                      cursor: "pointer",
                                      listStyle: "none",
                                    }}
                                  >
                                    Ausstattung auswählen
                                  </summary>

                                  <div
                                    style={{
                                      padding: 14,
                                      border: "1px solid #ddd",
                                      borderRadius: 8,
                                      marginTop: 5,
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: 18,
                                    }}
                                  >
                                    {[
                                      {
                                        title: "Räume und Aufenthaltsbereiche",
                                        items: [
                                          ["commercialOffice", "Büro"],
                                          [
                                            "commercialAdministration",
                                            "Verwaltungsräume",
                                          ],
                                          [
                                            "commercialMeetingRooms",
                                            "Besprechungsräume",
                                          ],
                                          [
                                            "commercialReception",
                                            "Empfangsbereich",
                                          ],
                                          ["commercialKitchen", "Küche"],
                                          ["commercialCanteen", "Kantine"],
                                          [
                                            "commercialStorageRoom",
                                            "Abstellraum",
                                          ],
                                          ["commercialBasement", "Keller"],
                                          ["commercialServerRoom", "Serverraum"],
                                        ],
                                      },
                                      {
                                        title: "Aufzüge und Hebetechnik",
                                        items: [
                                          [
                                            "commercialPassengerElevator",
                                            "Personenaufzug",
                                          ],
                                          [
                                            "commercialFreightElevator",
                                            "Lastenaufzug",
                                          ],
                                          [
                                            "commercialLiftingPlatforms",
                                            "Hebebühnen",
                                          ],
                                          ["commercialCrane", "Kran"],
                                          [
                                            "commercialBridgeCrane",
                                            "Brückenkran",
                                          ],
                                          [
                                            "commercialSwingCrane",
                                            "Schwenkkran",
                                          ],
                                        ],
                                      },
                                      {
                                        title: "Lager, Lieferung und Flächen",
                                        items: [
                                          [
                                            "commercialOutdoorStorage",
                                            "Außenlagerfläche",
                                          ],
                                          [
                                            "commercialLoadingRamp",
                                            "Laderampe",
                                          ],
                                          [
                                            "commercialGroundLevelDelivery",
                                            "Ebenerdige Anlieferung",
                                          ],
                                          [
                                            "commercialRollerShutterDoors",
                                            "Rolltore",
                                          ],
                                          [
                                            "commercialHeavyDutyFloor",
                                            "Schwerlastboden",
                                          ],
                                          [
                                            "commercialSalesArea",
                                            "Verkaufsfläche",
                                          ],
                                          [
                                            "commercialShopWindow",
                                            "Schaufenster",
                                          ],
                                        ],
                                      },
                                      {
                                        title: "Technische Ausstattung",
                                        items: [
                                          [
                                            "commercialAirConditioning",
                                            "Klimaanlage",
                                          ],
                                          [
                                            "commercialVentilation",
                                            "Lüftungsanlage",
                                          ],
                                          [
                                            "commercialFiberOptic",
                                            "Glasfaseranschluss",
                                          ],
                                          [
                                            "commercialHighVoltage",
                                            "Starkstromanschluss",
                                          ],
                                          [
                                            "commercialCompressedAir",
                                            "Druckluftanschluss",
                                          ],
                                          [
                                            "commercialEmergencyPower",
                                            "Notstromversorgung",
                                          ],
                                          [
                                            "commercialPhotovoltaics",
                                            "Photovoltaikanlage",
                                          ],
                                        ],
                                      },
                                      {
                                        title:
                                          "Kühlung, Produktion und Entsorgung",
                                        items: [
                                          [
                                            "commercialColdRooms",
                                            "Kühlräume",
                                          ],
                                          [
                                            "commercialFreezerRooms",
                                            "Tiefkühlräume",
                                          ],
                                          [
                                            "commercialFloorDrains",
                                            "Bodenabläufe",
                                          ],
                                          [
                                            "commercialOilSeparator",
                                            "Ölabscheider",
                                          ],
                                          [
                                            "commercialGreaseSeparator",
                                            "Fettabscheider",
                                          ],
                                        ],
                                      },
                                      {
                                        title: "Sicherheit und Brandschutz",
                                        items: [
                                          [
                                            "commercialSecuritySystem",
                                            "Sicherheitssystem",
                                          ],
                                          [
                                            "commercialAlarmSystem",
                                            "Alarmanlage",
                                          ],
                                          [
                                            "commercialVideoSurveillance",
                                            "Videoüberwachung",
                                          ],
                                          [
                                            "commercialSprinklerSystem",
                                            "Sprinkleranlage",
                                          ],
                                          [
                                            "commercialFireProtection",
                                            "Brandschutzanlage",
                                          ],
                                        ],
                                      },
                                    ].map((group) => (
                                      <div key={group.title}>
                                        <h4
                                          style={{
                                            ...styles.sectionHeading,
                                            fontSize: 13,
                                          }}
                                        >
                                          {group.title}
                                        </h4>

                                        <div
                                          style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: 9,
                                          }}
                                        >
                                          {group.items.map(
                                            ([field, label]) => (
                                              <label
                                                key={field}
                                                style={{
                                                  display: "flex",
                                                  alignItems: "center",
                                                  gap: 8,
                                                }}
                                              >
                                                <input
                                                  type="checkbox"
                                                  checked={
                                                    searchCriteria[propertyType]?.[
                                                      field
                                                    ] === "YES"
                                                  }
                                                  onChange={(e) =>
                                                    updateSearchCriteria(
                                                      propertyType,
                                                      field,
                                                      e.target.checked
                                                        ? "YES"
                                                        : "ANY"
                                                    )
                                                  }
                                                />
                                                {label}
                                              </label>
                                            )
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </details>
                              </Field>
                            </>
                          )}

                          {propertyType === "LAND" && (
                            <>
                              <Field label="Grundstücksart">
                                <select
                                  value={
                                    searchCriteria[propertyType]?.landType || ""
                                  }
                                  onChange={(e) =>
                                    updateSearchCriteria(
                                      propertyType,
                                      "landType",
                                      e.target.value
                                    )
                                  }
                                  style={styles.input}
                                >
                                  <option value="">Auswahl</option>
                                  {[
                                    "Wohngrundstück",
                                    "Gewerbegrundstück",
                                    "Industriegrundstück",
                                    "Mischgrundstück",
                                    "Sondergrundstück",
                                  ].map((item) => (
                                    <option key={item} value={item}>
                                      {item}
                                    </option>
                                  ))}
                                </select>
                              </Field>

                              <Field label="Grundstücksfläche (m²)">
                                <input
                                  type="number"
                                  min="0"
                                  value={
                                    searchCriteria[propertyType]?.landArea || ""
                                  }
                                  onChange={(e) =>
                                    updateSearchCriteria(
                                      propertyType,
                                      "landArea",
                                      e.target.value
                                    )
                                  }
                                  style={styles.input}
                                />
                              </Field>

                              <Field label="Erschließung">
                                <select
                                  value={
                                    searchCriteria[propertyType]
                                      ?.landDevelopment || ""
                                  }
                                  onChange={(e) =>
                                    updateSearchCriteria(
                                      propertyType,
                                      "landDevelopment",
                                      e.target.value
                                    )
                                  }
                                  style={styles.input}
                                >
                                  <option value="">Auswahl</option>
                                  <option value="DEVELOPED">Erschlossen</option>
                                  <option value="PARTIALLY_DEVELOPED">
                                    Teilweise erschlossen
                                  </option>
                                  <option value="UNDEVELOPED">
                                    Unerschlossen
                                  </option>
                                </select>
                              </Field>

                              <Field label="Bebaubar nach">
                                <details>
                                  <summary
                                    style={{
                                      ...styles.input,
                                      cursor: "pointer",
                                      listStyle: "none",
                                    }}
                                  >
                                    Auswahl
                                  </summary>
                                  <div
                                    style={{
                                      padding: 12,
                                      border: "1px solid #ddd",
                                      borderRadius: 8,
                                    }}
                                  >
                                    {[
                                      "Außengebiet",
                                      "Bebauungsplan",
                                      "Wie Nachbarbebauung",
                                    ].map((item) => (
                                      <label
                                        key={item}
                                        style={{
                                          display: "block",
                                          marginBottom: 8,
                                        }}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={(
                                            searchCriteria[propertyType]
                                              ?.landBuildability || []
                                          ).includes(item)}
                                          onChange={(e) => {
                                            const current =
                                              searchCriteria[propertyType]
                                                ?.landBuildability || [];

                                            updateSearchCriteria(
                                              propertyType,
                                              "landBuildability",
                                              e.target.checked
                                                ? [...current, item]
                                                : current.filter(
                                                    (value) => value !== item
                                                  )
                                            );
                                          }}
                                        />
                                        {" "}
                                        {item}
                                      </label>
                                    ))}
                                  </div>
                                </details>
                              </Field>

                              <Field label="Merkmale">
                                <details>
                                  <summary
                                    style={{
                                      ...styles.input,
                                      cursor: "pointer",
                                      listStyle: "none",
                                    }}
                                  >
                                    Auswahl
                                  </summary>
                                  <div
                                    style={{
                                      padding: 12,
                                      border: "1px solid #ddd",
                                      borderRadius: 8,
                                    }}
                                  >
                                    {[
                                      "Kurzfristig bebaubar",
                                      "Baugenehmigung vorhanden",
                                      "Baugenehmigung nicht vorhanden",
                                    ].map((item) => (
                                      <label
                                        key={item}
                                        style={{
                                          display: "block",
                                          marginBottom: 8,
                                        }}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={(
                                            searchCriteria[propertyType]
                                              ?.landFeatures || []
                                          ).includes(item)}
                                          onChange={(e) => {
                                            const current =
                                              searchCriteria[propertyType]
                                                ?.landFeatures || [];

                                            updateSearchCriteria(
                                              propertyType,
                                              "landFeatures",
                                              e.target.checked
                                                ? [...current, item]
                                                : current.filter(
                                                    (value) => value !== item
                                                  )
                                            );
                                          }}
                                        />
                                        {" "}
                                        {item}
                                      </label>
                                    ))}
                                  </div>
                                </details>
                              </Field>

                              <Field label="Grundstückslage">
                                <details>
                                  <summary
                                    style={{
                                      ...styles.input,
                                      cursor: "pointer",
                                      listStyle: "none",
                                    }}
                                  >
                                    Auswahl
                                  </summary>
                                  <div
                                    style={{
                                      padding: 12,
                                      border: "1px solid #ddd",
                                      borderRadius: 8,
                                    }}
                                  >
                                    {[
                                      "Ortslage",
                                      "Ortsrandlage",
                                      "Außenlage",
                                      "Gewerbegebiet",
                                      "Industriegebiet",
                                    ].map((item) => (
                                      <label
                                        key={item}
                                        style={{
                                          display: "block",
                                          marginBottom: 8,
                                        }}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={(
                                            searchCriteria[propertyType]
                                              ?.landLocation || []
                                          ).includes(item)}
                                          onChange={(e) => {
                                            const current =
                                              searchCriteria[propertyType]
                                                ?.landLocation || [];

                                            updateSearchCriteria(
                                              propertyType,
                                              "landLocation",
                                              e.target.checked
                                                ? [...current, item]
                                                : current.filter(
                                                    (value) => value !== item
                                                  )
                                            );
                                          }}
                                        />
                                        {" "}
                                        {item}
                                      </label>
                                    ))}
                                  </div>
                                </details>
                              </Field>

                              <Field label="Zufahrt">
                                <select
                                  value={
                                    searchCriteria[propertyType]?.landAccess ||
                                    ""
                                  }
                                  onChange={(e) =>
                                    updateSearchCriteria(
                                      propertyType,
                                      "landAccess",
                                      e.target.value
                                    )
                                  }
                                  style={styles.input}
                                >
                                  <option value="">Auswahl</option>
                                  <option value="PUBLIC_ROAD">
                                    Öffentliche Straße
                                  </option>
                                  <option value="PRIVATE_ROAD">Privatweg</option>
                                  <option value="FIELD_PATH">Feldweg</option>
                                  <option value="NO_ACCESS">Keine Zufahrt</option>
                                </select>
                              </Field>

                              <Field label="Wegerecht">
                                <select
                                  value={
                                    searchCriteria[propertyType]
                                      ?.landRightOfWay || ""
                                  }
                                  onChange={(e) =>
                                    updateSearchCriteria(
                                      propertyType,
                                      "landRightOfWay",
                                      e.target.value
                                    )
                                  }
                                  style={styles.input}
                                >
                                  <option value="">Auswahl</option>
                                  <option value="YES">Vorhanden</option>
                                  <option value="NO">Nicht vorhanden</option>
                                </select>
                              </Field>
                            </>
                          )}

                          {(propertyType === "APARTMENT" ||
                            propertyType === "HOUSE" ||
                            propertyType === "MIXED_USE") && (
                            <>
                              <Field label="Wohnfläche von (m²)">
                                <input
                                  type="number"
                                  min="0"
                                  value={
                                    searchCriteria[propertyType]
                                      ?.minLivingArea || ""
                                  }
                                  onChange={(e) =>
                                    updateSearchCriteria(
                                      propertyType,
                                      "minLivingArea",
                                      e.target.value
                                    )
                                  }
                                  style={styles.input}
                                />
                              </Field>

                              <Field label="Wohnfläche bis (m²)">
                                <input
                                  type="number"
                                  min="0"
                                  value={
                                    searchCriteria[propertyType]
                                      ?.maxLivingArea || ""
                                  }
                                  onChange={(e) =>
                                    updateSearchCriteria(
                                      propertyType,
                                      "maxLivingArea",
                                      e.target.value
                                    )
                                  }
                                  style={styles.input}
                                />
                              </Field>
                            </>
                          )}

                          {(propertyType === "APARTMENT" ||
                            propertyType === "HOUSE" ||
                            propertyType === "MIXED_USE") && (
                            <Field label="Wohnlage">
                              <details style={{ position: "relative" }}>
                                <summary
                                  style={{
                                    ...styles.input,
                                    cursor: "pointer",
                                    listStyle: "none",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                  }}
                                >
                                  <span>
                                    {(
                                      searchCriteria[propertyType]
                                        ?.desiredLocations || []
                                    ).length > 0
                                      ? `${
                                          searchCriteria[propertyType]
                                            .desiredLocations.length
                                        } ausgewählt`
                                      : "Auswahl"}
                                  </span>
                                  <span>▾</span>
                                </summary>

                                <div
                                  style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr",
                                    gap: "12px",
                                    padding: "14px",
                                    border: "1px solid #ddd",
                                    borderRadius: "8px",
                                    marginTop: "5px",
                                    background: "#fff",
                                  }}
                                >
                                  {[
                                    "Innenstadt",
                                    "Zentrumsnah",
                                    "Stadtrand",
                                    "Wohngebiet",
                                    "Ruhige Wohnlage",
                                    "Ländlich",
                                    "Ortsrand",
                                    "Alleinlage",
                                    "Am See",
                                    "Am Wasser",
                                    "Berglage",
                                    "Beliebig",
                                  ].map((location) => (
                                    <label
                                      key={location}
                                      style={{
                                        display: "flex",
                                        alignItems: "flex-start",
                                        gap: "9px",
                                        fontSize: "15px",
                                        lineHeight: "1.4",
                                        cursor: "pointer",
                                        minWidth: 0,
                                      }}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={(
                                          searchCriteria[propertyType]
                                            ?.desiredLocations || []
                                        ).includes(location)}
                                        onChange={(e) => {
                                          const current =
                                            searchCriteria[propertyType]
                                              ?.desiredLocations || [];

                                          updateSearchCriteria(
                                            propertyType,
                                            "desiredLocations",
                                            e.target.checked
                                              ? [...current, location]
                                              : current.filter(
                                                  (item) => item !== location
                                                )
                                          );
                                        }}
                                        style={{
                                          flexShrink: 0,
                                          marginTop: "3px",
                                        }}
                                      />
                                      <span
                                        style={{
                                          minWidth: 0,
                                          overflowWrap: "break-word",
                                        }}
                                      >
                                        {location}
                                      </span>
                                    </label>
                                  ))}
                                </div>
                              </details>
                            </Field>
                          )}

                          {(propertyType === "APARTMENT" ||
                            propertyType === "HOUSE" ||
                            propertyType === "MIXED_USE") && (
                            <>
                              <Field label="Zimmeranzahl">
                                <details style={{ position: "relative" }}>
                                  <summary
                                    style={{
                                      ...styles.input,
                                      cursor: "pointer",
                                      listStyle: "none",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                    }}
                                  >
                                    <span>
                                      {(
                                        searchCriteria[propertyType]?.rooms ||
                                        []
                                      ).length > 0
                                        ? `${
                                            searchCriteria[propertyType].rooms
                                              .length
                                          } ausgewählt`
                                        : "Auswahl"}
                                    </span>
                                    <span>▾</span>
                                  </summary>

                                  <div
                                    style={{
                                      display: "grid",
                                      gridTemplateColumns: "1fr",
                                      gap: "12px",
                                      padding: "14px",
                                      border: "1px solid #ddd",
                                      borderRadius: "8px",
                                      marginTop: "5px",
                                      background: "#fff",
                                      maxHeight: "240px",
                                      overflowY: "auto",
                                    }}
                                  >
                                    {Array.from(
                                      { length: 50 },
                                      (_, i) => i + 1
                                    ).map((rooms) => (
                                      <label
                                        key={rooms}
                                        style={{
                                          display: "flex",
                                          alignItems: "center",
                                          gap: "9px",
                                          fontSize: "15px",
                                          cursor: "pointer",
                                        }}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={(
                                            searchCriteria[propertyType]
                                              ?.rooms || []
                                          ).includes(rooms)}
                                          onChange={(e) => {
                                            const currentRooms =
                                              searchCriteria[propertyType]
                                                ?.rooms || [];

                                            updateSearchCriteria(
                                              propertyType,
                                              "rooms",
                                              e.target.checked
                                                ? [...currentRooms, rooms]
                                                : currentRooms.filter(
                                                    (room) => room !== rooms
                                                  )
                                            );
                                          }}
                                        />
                                        {rooms} Zimmer
                                      </label>
                                    ))}
                                  </div>
                                </details>
                              </Field>

                              <Field label="Umfeld">
                                <details style={{ position: "relative" }}>
                                  <summary
                                    style={{
                                      ...styles.input,
                                      cursor: "pointer",
                                      listStyle: "none",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                    }}
                                  >
                                    <span>Auswahl</span>
                                    <span>▾</span>
                                  </summary>

                                  <div
                                    style={{
                                      display: "grid",
                                      gridTemplateColumns: "1fr",
                                      gap: "12px",
                                      padding: "14px",
                                      border: "1px solid #ddd",
                                      borderRadius: "8px",
                                      marginTop: "5px",
                                      background: "#fff",
                                      maxHeight: "240px",
                                      overflowY: "auto",
                                    }}
                                  >
                                    {[
                                      ["kindergarten", "Kindergarten"],
                                      ["daycare", "Kindertagesstätte"],
                                      ["primarySchool", "Grundschule"],
                                      [
                                        "secondarySchools",
                                        "Weiterführende Schulen",
                                      ],
                                      [
                                        "publicTransport",
                                        "Öffentliche Verkehrsmittel",
                                      ],
                                      [
                                        "convenientTraffic",
                                        "Gute Verkehrsanbindung",
                                      ],
                                      ["garden", "Garten"],
                                      ["playground", "Spielplatz"],
                                      [
                                        "leisureActivities",
                                        "Freizeitmöglichkeiten",
                                      ],
                                      ["doctors", "Ärzte"],
                                      ["pharmacies", "Apotheken"],
                                      [
                                        "dailyNeeds",
                                        "Einkaufsmöglichkeiten / täglicher Bedarf",
                                      ],
                                    ].map(([field, label]) => (
                                      <label
                                        key={field}
                                        style={{
                                          display: "flex",
                                          alignItems: "center",
                                          gap: "9px",
                                          fontSize: "15px",
                                          cursor: "pointer",
                                        }}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={
                                            searchCriteria[propertyType]?.[
                                              field
                                            ] === "YES"
                                          }
                                          onChange={(e) =>
                                            updateSearchCriteria(
                                              propertyType,
                                              field,
                                              e.target.checked ? "YES" : "ANY"
                                            )
                                          }
                                        />
                                        {label}
                                      </label>
                                    ))}
                                  </div>
                                </details>
                              </Field>
                            </>
                          )}

                          {propertyType === "MIXED_USE" && (
                            <>
                              <Field label="Sozialräume">
                                <details>
                                  <summary
                                    style={{
                                      ...styles.input,
                                      cursor: "pointer",
                                      listStyle: "none",
                                    }}
                                  >
                                    Auswahl
                                  </summary>
                                  <div
                                    style={{
                                      padding: 12,
                                      border: "1px solid #ddd",
                                      borderRadius: 8,
                                    }}
                                  >
                                    {[
                                      ["commercialBreakRoom", "Pausenraum"],
                                      ["commercialLounge", "Aufenthaltsraum"],
                                      [
                                        "commercialChangingRooms",
                                        "Umkleideraum",
                                      ],
                                      ["commercialToilets", "Toiletten"],
                                      ["commercialWashrooms", "Waschraum"],
                                      ["commercialShowers", "Dusche"],
                                    ].map(([field, label]) => (
                                      <label
                                        key={field}
                                        style={{
                                          display: "block",
                                          marginBottom: 8,
                                        }}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={
                                            searchCriteria[propertyType]?.[
                                              field
                                            ] === "YES"
                                          }
                                          onChange={(e) =>
                                            updateSearchCriteria(
                                              propertyType,
                                              field,
                                              e.target.checked ? "YES" : "ANY"
                                            )
                                          }
                                        />
                                        {" "}
                                        {label}
                                      </label>
                                    ))}
                                  </div>
                                </details>
                              </Field>

                              <Field label="Nutzfläche gesamt (m²)">
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={
                                    searchCriteria[propertyType]
                                      ?.totalUsableArea || ""
                                  }
                                  onChange={(e) =>
                                    updateSearchCriteria(
                                      propertyType,
                                      "totalUsableArea",
                                      e.target.value
                                    )
                                  }
                                  style={styles.input}
                                />
                              </Field>

                              <Field label="Lagerfläche (m²)">
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={
                                    searchCriteria[propertyType]?.storageArea ||
                                    ""
                                  }
                                  onChange={(e) =>
                                    updateSearchCriteria(
                                      propertyType,
                                      "storageArea",
                                      e.target.value
                                    )
                                  }
                                  style={styles.input}
                                />
                              </Field>
                            </>
                          )}

                          {propertyType !== "COMMERCIAL" &&
                            propertyType !== "LAND" && (
                              <Field label="Parkmöglichkeiten">
                                <details style={{ position: "relative" }}>
                                  <summary
                                    style={{
                                      ...styles.input,
                                      cursor: "pointer",
                                      listStyle: "none",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                    }}
                                  >
                                    <span>
                                      {[
                                        "garage",
                                        "parkingSpace",
                                        "carport",
                                        "undergroundParking",
                                        "duplexParking",
                                      ].filter(
                                        (field) =>
                                          searchCriteria[propertyType]?.[
                                            field
                                          ] === "YES"
                                      ).length > 0
                                        ? `${
                                            [
                                              "garage",
                                              "parkingSpace",
                                              "carport",
                                              "undergroundParking",
                                              "duplexParking",
                                            ].filter(
                                              (field) =>
                                                searchCriteria[propertyType]?.[
                                                  field
                                                ] === "YES"
                                            ).length
                                          } ausgewählt`
                                        : "Auswahl"}
                                    </span>
                                    <span>▾</span>
                                  </summary>

                                  <div
                                    style={{
                                      display: "grid",
                                      gridTemplateColumns: "1fr",
                                      gap: "12px",
                                      padding: "14px",
                                      border: "1px solid #ddd",
                                      borderRadius: "8px",
                                      marginTop: "5px",
                                      background: "#fff",
                                    }}
                                  >
                                    {[
                                      ["garage", "Garage"],
                                      ["parkingSpace", "Stellplatz"],
                                      ["carport", "Carport"],
                                      [
                                        "undergroundParking",
                                        "Tiefgarage",
                                      ],
                                      [
                                        "duplexParking",
                                        "Duplex-Stellplatz",
                                      ],
                                    ].map(([field, label]) => (
                                      <label
                                        key={field}
                                        style={{
                                          display: "flex",
                                          alignItems: "center",
                                          gap: "9px",
                                          fontSize: "15px",
                                          cursor: "pointer",
                                        }}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={
                                            searchCriteria[propertyType]?.[
                                              field
                                            ] === "YES"
                                          }
                                          onChange={(e) =>
                                            updateSearchCriteria(
                                              propertyType,
                                              field,
                                              e.target.checked ? "YES" : "ANY"
                                            )
                                          }
                                        />
                                        {label}
                                      </label>
                                    ))}
                                  </div>
                                </details>
                              </Field>
                            )}

                          {propertyType !== "COMMERCIAL" &&
                            propertyType !== "LAND" && (
                              <Field label="Anzahl Stellplätze">
                                <input
                                  type="number"
                                  min="0"
                                  step="1"
                                  value={
                                    searchCriteria[propertyType]?.parkingCount ||
                                    ""
                                  }
                                  onChange={(e) =>
                                    updateSearchCriteria(
                                      propertyType,
                                      "parkingCount",
                                      e.target.value
                                    )
                                  }
                                  style={styles.input}
                                />
                              </Field>
                            )}

                          {propertyType !== "COMMERCIAL" &&
                            propertyType !== "LAND" && (
                              <Field label="Ausstattung">
                                <details style={{ position: "relative" }}>
                                  <summary
                                    style={{
                                      ...styles.input,
                                      cursor: "pointer",
                                      listStyle: "none",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                    }}
                                  >
                                    <span>
                                      {[
                                        "fittedKitchen",
                                        "elevator",
                                        "basement",
                                        "underfloorHeating",
                                        "airConditioning",
                                        "daylightBathroom",
                                        "guestToilet",
                                        "separateToilet",
                                        "bathTubAndToilet",
                                        "showerAndToilet",
                                        "bathTubAndShower",
                                        "secondBathroom",
                                        "smartHome",
                                        "electricShutters",
                                        "intercom",
                                        "videoIntercom",
                                        "parquet",
                                      ].filter(
                                        (field) =>
                                          searchCriteria[propertyType]?.[
                                            field
                                          ] === "YES"
                                      ).length > 0
                                        ? `${
                                            [
                                              "fittedKitchen",
                                              "elevator",
                                              "basement",
                                              "underfloorHeating",
                                              "airConditioning",
                                              "daylightBathroom",
                                              "guestToilet",
                                              "separateToilet",
                                              "bathTubAndToilet",
                                              "showerAndToilet",
                                              "bathTubAndShower",
                                              "secondBathroom",
                                              "smartHome",
                                              "electricShutters",
                                              "intercom",
                                              "videoIntercom",
                                              "parquet",
                                            ].filter(
                                              (field) =>
                                                searchCriteria[propertyType]?.[
                                                  field
                                                ] === "YES"
                                            ).length
                                          } ausgewählt`
                                        : "Auswahl"}
                                    </span>
                                    <span>▾</span>
                                  </summary>

                                  <div
                                    style={{
                                      display: "grid",
                                      gridTemplateColumns: "1fr",
                                      gap: "12px",
                                      padding: "14px",
                                      border: "1px solid #ddd",
                                      borderRadius: "8px",
                                      marginTop: "5px",
                                      background: "#fff",
                                    }}
                                  >
                                    {[
                                      ["fittedKitchen", "Einbauküche"],
                                      ["elevator", "Aufzug"],
                                      ["basement", "Keller"],
                                      [
                                        "underfloorHeating",
                                        "Fußbodenheizung",
                                      ],
                                      ["airConditioning", "Klimaanlage"],
                                      ["daylightBathroom", "Tageslichtbad"],
                                      ["guestToilet", "Gäste-WC"],
                                      ["separateToilet", "Separates WC"],
                                      ["bathTubAndToilet", "Bad mit Wanne"],
                                      ["showerAndToilet", "Bad mit Dusche"],
                                      [
                                        "bathTubAndShower",
                                        "Bad mit Wanne und Dusche",
                                      ],
                                      ["secondBathroom", "Zweites Bad"],
                                      ["smartHome", "Smart-Home"],
                                      [
                                        "electricShutters",
                                        "Elektrische Rollläden",
                                      ],
                                      [
                                        "intercom",
                                        "Gegensprechanlage",
                                      ],
                                      [
                                        "videoIntercom",
                                        "Gegensprechanlage mit Video",
                                      ],
                                      ["parquet", "Parkett"],
                                    ].map(([field, label]) => (
                                      <label
                                        key={field}
                                        style={{
                                          display: "flex",
                                          alignItems: "center",
                                          gap: "9px",
                                          fontSize: "15px",
                                          cursor: "pointer",
                                        }}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={
                                            searchCriteria[propertyType]?.[
                                              field
                                            ] === "YES"
                                          }
                                          onChange={(e) =>
                                            updateSearchCriteria(
                                              propertyType,
                                              field,
                                              e.target.checked ? "YES" : "ANY"
                                            )
                                          }
                                        />
                                        {label}
                                      </label>
                                    ))}
                                  </div>
                                </details>
                              </Field>
                            )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      border: "1px solid #e5e7eb",
                      borderRadius: "12px",
                      padding: "20px",
                    }}
                  >
                    <h3 style={styles.sectionHeading}>Personen & Einzug</h3>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
                        gap: 16,
                        marginBottom: 16,
                      }}
                    >
                      <Field label="Anzahl Personen">
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={form.householdSize}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              householdSize: e.target.value,
                            })
                          }
                          style={styles.input}
                        />
                      </Field>

                      <Field label="davon Kinder">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={form.childrenCount}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              childrenCount: e.target.value,
                            })
                          }
                          style={styles.input}
                        />
                      </Field>

                      <Field label="Körperliche Einschränkungen">
                        <select
                          value={form.physicalLimitations ? "YES" : "NO"}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              physicalLimitations:
                                e.target.value === "YES",
                              physicalLimitationsDetails:
                                e.target.value === "YES"
                                  ? form.physicalLimitationsDetails
                                  : "",
                            })
                          }
                          style={styles.input}
                        >
                          <option value="NO">Nein</option>
                          <option value="YES">Ja</option>
                        </select>
                      </Field>

                      {form.physicalLimitations && (
                        <Field label="Art der körperlichen Einschränkung">
                          <input
                            type="text"
                            value={form.physicalLimitationsDetails}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                physicalLimitationsDetails: e.target.value,
                              })
                            }
                            placeholder="Bitte näher beschreiben"
                            style={styles.input}
                          />
                        </Field>
                      )}

                      <Field label="Einzugstermin">
                        <select
                          value={form.moveInTime}
                          onChange={(e) =>
                            setForm({ ...form, moveInTime: e.target.value })
                          }
                          style={styles.input}
                        >
                          <option value="">Auswahl</option>
                          <option value="WITHIN_3_MONTHS">
                            Innerhalb 3 Monate
                          </option>
                          <option value="WITHIN_6_MONTHS">
                            Innerhalb 6 Monate
                          </option>
                          <option value="WITHIN_9_MONTHS">
                            Innerhalb 9 Monate
                          </option>
                          <option value="WITHIN_12_MONTHS">
                            Innerhalb 12 Monate
                          </option>
                          <option value="FLEXIBLE">Flexibel</option>
                          <option value="LONG_TERM">Langfristig</option>
                        </select>
                      </Field>
                    </div>
                  </div>

                  <div
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      border: "1px solid #e5e7eb",
                      borderRadius: "12px",
                      padding: "20px",
                    }}
                  >
                    <h3 style={styles.sectionHeading}>Finanzen</h3>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
                        gap: 16,
                        marginBottom: 16,
                      }}
                    >
                      <Field label="Finanzierung geprüft">
                        <select
                          value={form.financingChecked}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              financingChecked: e.target.value,
                            })
                          }
                          style={styles.input}
                        >
                          <option value="NO">Nein</option>
                          <option value="YES">Ja</option>
                          <option value="PENDING">Noch nicht geprüft</option>
                        </select>
                      </Field>

                      <Field label="Finanzierungsberatung gewünscht">
                        <select
                          value={
                            form.financingInquiryWanted ? "YES" : "NO"
                          }
                          onChange={(e) =>
                            setForm({
                              ...form,
                              financingInquiryWanted:
                                e.target.value === "YES",
                            })
                          }
                          style={styles.input}
                        >
                          <option value="YES">Ja</option>
                          <option value="NO">Nein</option>
                        </select>
                      </Field>

                      <Field label="Eigenkapital vorhanden">
                        <select
                          value={form.equityUsed ? "YES" : "NO"}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              equityUsed: e.target.value === "YES",
                            })
                          }
                          style={styles.input}
                        >
                          <option value="YES">Ja</option>
                          <option value="NO">Nein</option>
                        </select>
                      </Field>

                      {form.equityUsed && (
                        <Field label="Eigenkapital in €">
                          <input
                            type="number"
                            min="0"
                            step="1000"
                            value={form.equityAmount}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                equityAmount: e.target.value,
                              })
                            }
                            style={styles.input}
                          />
                        </Field>
                      )}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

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
        <div
          style={{
            ...styles.toolbar,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 10,
          }}
        >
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
            {roleOptions.map((role) => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>

          <select
            value={propertyTypeFilter}
            onChange={(e) => setPropertyTypeFilter(e.target.value)}
            style={{ ...styles.input, maxWidth: 190 }}
          >
            <option value="">Immobilienart</option>
            <option value="APARTMENT">Wohnung</option>
            <option value="HOUSE">Haus</option>
            <option value="MIXED_USE">Wohn- und Geschäftshaus</option>
            <option value="COMMERCIAL">Gewerbe</option>
            <option value="AGRICULTURAL">Landwirtschaft</option>
            <option value="LAND">Grundstück</option>
            <option value="OTHER">Sonstige</option>
          </select>

          <select
            value={roomsFilter}
            onChange={(e) => setRoomsFilter(e.target.value)}
            style={{ ...styles.input, maxWidth: 140 }}
          >
            <option value="">Zimmeranzahl</option>
            {Array.from({ length: 11 }, (_, i) => (i + 2) / 2).map(
              (rooms) => (
                <option key={rooms} value={String(rooms)}>
                  {rooms} Zimmer
                </option>
              )
            )}
          </select>

          <select
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value)}
            style={{ ...styles.input, maxWidth: 160 }}
          >
            <option value="">Kaufpreis bis</option>
            {[
              100000,
              150000,
              200000,
              250000,
              300000,
              350000,
              400000,
              450000,
              500000,
              600000,
              750000,
              1000000,
            ].map((price) => (
              <option key={price} value={String(price)}>
                {price.toLocaleString("de-DE")} €
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p style={styles.footerNote}>Kontakte werden geladen ...</p>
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

                      {contact.searchProfile?.criteria.map(
                        (criterion, index) => {
                          const displayLine = formatSearchProfileLine(
                            contact,
                            criterion
                          );

                          if (!displayLine) return null;

                          return (
                            <div
                              key={index}
                              style={{
                                ...styles.muted,
                                marginTop: 4,
                              }}
                            >
                              {displayLine}
                            </div>
                          );
                        }
                      )}
                    </td>

                    <td style={styles.td}>
                      <span style={styles.tag}>
                        {contact.kind === "COMPANY"
                          ? "Unternehmen"
                          : "Privatperson"}
                      </span>
                      <div style={styles.muted}>
                        {contact.roles
                          .map(
                            (role) =>
                              roleOptions.find(
                                (option) => option.value === role
                              )?.label || role
                          )
                          .join(", ")}
                      </div>
                    </td>

                    <td style={styles.td}>
                      <div>{contact.email || "–"}</div>
                      <small style={styles.muted}>
                        {contact.phone || "–"}
                      </small>
                    </td>

                    <td style={styles.td}>
                      {contact.employee || "–"}
                    </td>

                    <td style={styles.td}>
                      {contact.employee || "–"}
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
    display: "grid",
    gridTemplateColumns: "1fr",
    width: "100%",
    boxSizing: "border-box",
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