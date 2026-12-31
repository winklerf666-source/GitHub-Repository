import { NextResponse } from "next/server";
import { ContactType, ContactKind, Prisma } from "@prisma/client";
import { prisma } from "../../../lib/prisma";
import { getCurrentUser } from "../../../lib/auth";

const typeToDatabase: Record<string, ContactType> = {
  Käufer: "BUYER",
  Verkäufer: "SELLER",
  Vermieter: "LANDLORD",
  Mieter: "TENANT",
  Sonstige: "OTHER",
};

const typeToDisplay: Record<ContactType, string> = {
  BUYER: "Käufer",
  SELLER: "Verkäufer",
  LANDLORD: "Vermieter",
  TENANT: "Mieter",
  OTHER: "Sonstige",
};

function formatContact(
  contact: Prisma.ContactGetPayload<{
    include: {
      searchProfile: {
        include: {
          criteria: true,
          locations: true,
        },
      },
      propertyOwnerships: {
        include: {
          property: true,
        },
      },
    },
  }>
) {
  return {
    id: contact.id,
    kind: contact.kind,
    roles: contact.roles ?? [],
    firstName: contact.firstName ?? "",
    lastName: contact.lastName ?? "",
    companyName: contact.companyName ?? "",
    legalForm: contact.legalForm ?? "",
    salutation: contact.salutation ?? "",
    title: contact.title ?? "",
    dateOfBirth: contact.dateOfBirth,
    email: contact.email ?? "",
    phone: contact.phone ?? "",
    street: contact.street ?? "",
    houseNumber: contact.houseNumber ?? "",
    postalCode: contact.postalCode ?? "",
    city: contact.city ?? "",
    employee: contact.employeeName,
    notes: contact.notes ?? "",
    ownedProperties: contact.propertyOwnerships.map((ownership) => ({
      id: ownership.property.id,
      title: ownership.property.title ?? "",
      propertyType: ownership.property.propertyType,
      propertySubType: ownership.property.propertySubType,
      city: ownership.property.city ?? "",
      price: ownership.property.price?.toString() ?? null,
      rooms: ownership.property.rooms === null ? null : Number(ownership.property.rooms),
    })),
    
searchProfile: contact.searchProfile
  ? {
      financingChecked: contact.searchProfile.financingChecked,
      financingInquiryWanted: contact.searchProfile.financingInquiryWanted,
      equityUsed: contact.searchProfile.equityUsed,
      equityAmount: contact.searchProfile.equityAmount?.toString() ?? null,
      householdSize: contact.searchProfile.householdSize,
      childrenCount: contact.searchProfile.childrenCount,
      physicalLimitations: contact.searchProfile.physicalLimitations,
      physicalLimitationsDetails: contact.searchProfile.physicalLimitationsDetails ?? "",
      moveInTime: contact.searchProfile.moveInTime,
      notes: contact.searchProfile.notes,
      propertyTypes: contact.searchProfile.propertyTypes,
      locations: contact.searchProfile.locations.map((location) => ({
        id: location.id,
        city: location.city,
        radiusKm: location.radiusKm,
      })),
      criteria: contact.searchProfile.criteria.map((criterion) => ({
        propertyType: criterion.propertyType,
        houseSubType: criterion.houseSubType,
        apartmentSubType: criterion.apartmentSubType,
        mixedUseSubType: criterion.mixedUseSubType,
        commercialSubType: criterion.commercialSubType,
        commercialOffice: criterion.commercialOffice,
        commercialAdministration: criterion.commercialAdministration,
        commercialBreakRoom: criterion.commercialBreakRoom,
        commercialLounge: criterion.commercialLounge,
        commercialChangingRooms: criterion.commercialChangingRooms,
        commercialToilets: criterion.commercialToilets,
        commercialWashrooms: criterion.commercialWashrooms,
        commercialShowers: criterion.commercialShowers,
        commercialMeetingRooms: criterion.commercialMeetingRooms,
        commercialReception: criterion.commercialReception,
        commercialKitchen: criterion.commercialKitchen,
        commercialCanteen: criterion.commercialCanteen,
        commercialSocialRooms: criterion.commercialSocialRooms,        
        commercialStorageRoom: criterion.commercialStorageRoom,
        commercialBasement: criterion.commercialBasement,
        commercialServerRoom: criterion.commercialServerRoom,
        commercialPassengerElevator: criterion.commercialPassengerElevator,
        commercialFreightElevator: criterion.commercialFreightElevator,
        commercialLiftingPlatforms: criterion.commercialLiftingPlatforms,
        commercialOutdoorStorage: criterion.commercialOutdoorStorage,
        commercialLoadingRamp: criterion.commercialLoadingRamp,
        commercialGroundLevelDelivery: criterion.commercialGroundLevelDelivery,
        commercialRollerShutterDoors: criterion.commercialRollerShutterDoors,
        commercialHeavyDutyFloor: criterion.commercialHeavyDutyFloor,
        commercialSalesArea: criterion.commercialSalesArea,
        commercialShopWindow: criterion.commercialShopWindow,
        commercialAirConditioning: criterion.commercialAirConditioning,
        commercialVentilation: criterion.commercialVentilation,
        commercialFiberOptic: criterion.commercialFiberOptic,
        commercialHighVoltage: criterion.commercialHighVoltage,
        commercialCompressedAir: criterion.commercialCompressedAir,
        commercialEmergencyPower: criterion.commercialEmergencyPower,
        commercialPhotovoltaics: criterion.commercialPhotovoltaics,
        commercialColdRooms: criterion.commercialColdRooms,
        commercialFreezerRooms: criterion.commercialFreezerRooms,
        commercialFloorDrains: criterion.commercialFloorDrains,
        commercialOilSeparator: criterion.commercialOilSeparator,
        commercialGreaseSeparator: criterion.commercialGreaseSeparator,
        commercialSecuritySystem: criterion.commercialSecuritySystem,
        commercialAlarmSystem: criterion.commercialAlarmSystem,
        commercialVideoSurveillance: criterion.commercialVideoSurveillance,
        commercialSprinklerSystem: criterion.commercialSprinklerSystem,
        commercialFireProtection: criterion.commercialFireProtection,
        commercialCrane: criterion.commercialCrane,
        commercialBridgeCrane: criterion.commercialBridgeCrane,
        commercialSwingCrane: criterion.commercialSwingCrane,
        socialRooms: criterion.socialRooms,
        separateToilets: criterion.separateToilets,
        storageArea: criterion.storageArea?.toString() ?? null,
        totalUsableArea: criterion.totalUsableArea?.toString() ?? null,
        maxPrice: criterion.maxPrice?.toString() ?? null,
        minLivingArea: criterion.minLivingArea?.toString() ?? null,
        maxLivingArea: criterion.maxLivingArea?.toString() ?? null,
        commercialUsableArea: criterion.commercialUsableArea?.toString() ?? null,
        commercialProductionArea: criterion.commercialProductionArea?.toString() ?? null,
        commercialStorageArea: criterion.commercialStorageArea?.toString() ?? null,
        rooms: criterion.rooms,
        desiredLocations: criterion.desiredLocations,
        locationType: criterion.locationType,
        kindergarten: criterion.kindergarten,
        daycare: criterion.daycare,
        primarySchool: criterion.primarySchool,
        secondarySchools: criterion.secondarySchools,
        garage: criterion.garage,
        parkingSpace: criterion.parkingSpace,
        carport: criterion.carport,
        undergroundParking: criterion.undergroundParking,
        duplexParking: criterion.duplexParking,
        parkingCount: criterion.parkingCount,
        balcony: criterion.balcony,
        terrace: criterion.terrace,
        fittedKitchen: criterion.fittedKitchen,
        elevator: criterion.elevator,
        basement: criterion.basement,
        underfloorHeating: criterion.underfloorHeating,
        airConditioning: criterion.airConditioning,
        daylightBathroom: criterion.daylightBathroom,
        guestToilet: criterion.guestToilet,
        separateToilet: criterion.separateToilet,
        bathTubAndToilet: criterion.bathTubAndToilet,
        showerAndToilet: criterion.showerAndToilet,
        bathTubAndShower: criterion.bathTubAndShower,
        secondBathroom: criterion.secondBathroom,
        smartHome: criterion.smartHome,
        electricShutters: criterion.electricShutters,
        intercom: criterion.intercom,
        videoIntercom: criterion.videoIntercom,
        parquet: criterion.parquet,
        otherEquipment: criterion.otherEquipment,
        barrierFree: criterion.barrierFree,
        publicTransport: criterion.publicTransport,
        convenientTraffic: criterion.convenientTraffic,
        garden: criterion.garden,
        playground: criterion.playground,
        leisureActivities: criterion.leisureActivities,
        doctors: criterion.doctors,
        pharmacies: criterion.pharmacies,
        dailyNeeds: criterion.dailyNeeds,
      })),
    }
  : null,
    type: typeToDisplay[contact.type],
  };
}

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Bitte zuerst anmelden." },
        { status: 401 }
      );
    }
    
    const contacts = await prisma.contact.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        searchProfile: {
          include: {
            criteria: true,
            locations: true,
          },
        },
        propertyOwnerships: {
          include: {
            property: true,
          },
        },
      },
    });

    return NextResponse.json(contacts.map(formatContact));
  } catch (error) {
    console.error("Fehler beim Laden der Kontakte:", error);
    return NextResponse.json(
      { error: "Kontakte konnten nicht geladen werden." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Bitte zuerst anmelden." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const kind = ["PERSON", "CAPITAL_INVESTOR", "INVESTOR", "COMPANY"].includes(body.kind)
      ? body.kind
      : "PERSON";

    const contact = await prisma.$transaction(async (tx) => {
      const newContact = await tx.contact.create({
        data: {
          kind,
          firstName: kind === "PERSON" ? body.firstName.trim() : null,
          lastName: kind === "PERSON" ? body.lastName.trim() : null,
          companyName: kind === "COMPANY" ? body.companyName.trim() : null,
          legalForm: body.legalForm?.trim() || null,
          salutation: body.salutation?.trim() || null,
          title: body.title?.trim() || null,
          dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
          type: typeToDatabase[body.type],
          roles: body.roles || [],
          email: body.email?.trim() || null,          
          phone: body.phone?.trim() || null,
          street: body.street?.trim() || null,
          houseNumber: body.houseNumber?.trim() || null,
          postalCode: body.postalCode?.trim() || null,
          city: body.city?.trim() || null,
          notes: body.notes?.trim() || null,
          employeeName: body.employee?.trim() || "Nicht zugewiesen",          
        },
      });

      if (body.roles?.some((role: string) =>
        ["INTERESTED", "INTERESTED_FEMALE", "CAPITAL_INVESTOR", "INVESTOR"].includes(role)
      )) {
        await tx.searchProfile.create({
          data: {
            contactId: newContact.id,
            financingChecked: body.financingChecked || "PENDING",
            financingInquiryWanted: body.financingInquiryWanted || false,
            equityUsed: body.equityUsed || false,
            equityAmount: body.equityAmount ? Number(body.equityAmount) : null,
            householdSize: body.householdSize ? Number(body.householdSize) : null,
            childrenCount: body.childrenCount ? Number(body.childrenCount) : null,
            physicalLimitations: body.physicalLimitations ?? false,
            physicalLimitationsDetails: body.physicalLimitationsDetails?.trim() || null,
            moveInTime: body.moveInTime || null,
            notes: body.notes || null,
            propertyTypes: body.propertyTypes || [],
            locations: {
              create: (body.searchCities || []).map((city: string) => ({
                city,
                radiusKm: body.searchRadius ? Number(body.searchRadius) : null,
              })),
            },            
            criteria: {
              create: Object.entries(body.searchCriteria || {}).map(
                ([propertyType, criterion]: [string, any]) => ({
                  propertyType: propertyType as any,
                  maxPrice: criterion.maxPrice ? Number(criterion.maxPrice) : null,
                  minLivingArea: criterion.minLivingArea
                    ? Number(criterion.minLivingArea)
                    : null,
                  maxLivingArea: criterion.maxLivingArea
                    ? Number(criterion.maxLivingArea)
                    : null,
                  commercialUsableArea: criterion.commercialUsableArea
                    ? Number(criterion.commercialUsableArea)
                    : null,
                  commercialProductionArea: criterion.commercialProductionArea
                    ? Number(criterion.commercialProductionArea)
                    : null,
                  commercialStorageArea: criterion.commercialStorageArea
                    ? Number(criterion.commercialStorageArea)
                    : null,

                  // Grundstück
                  landType: criterion.landType || null,
                  landArea: criterion.landArea
                    ? new Prisma.Decimal(criterion.landArea)
                    : null,
                  landDevelopment: criterion.landDevelopment || null,
                  landBuildability: criterion.landBuildability || [],
                  landFeatures: criterion.landFeatures || [],
                  landLocation: criterion.landLocation || [],
                  landAccess: criterion.landAccess || null,
                  landRightOfWay: criterion.landRightOfWay || null,

                  rooms: criterion.rooms || [],
                  desiredLocations: criterion.desiredLocations || [],
                  houseSubType: criterion.houseSubType || null,
                  apartmentSubType: criterion.apartmentSubType || null,
                  mixedUseSubType: criterion.mixedUseSubType || null,
                  commercialSubType: criterion.commercialSubType || null,
                  commercialOffice: criterion.commercialOffice || "ANY",
                  commercialAdministration: criterion.commercialAdministration || "ANY",
                  commercialBreakRoom: criterion.commercialBreakRoom || "ANY",
                  commercialLounge: criterion.commercialLounge || "ANY",
                  commercialChangingRooms: criterion.commercialChangingRooms || "ANY",
                  commercialToilets: criterion.commercialToilets || "ANY",
                  commercialWashrooms: criterion.commercialWashrooms || "ANY",
                  commercialShowers: criterion.commercialShowers || "ANY",
                  commercialMeetingRooms: criterion.commercialMeetingRooms || "ANY",
                  commercialReception: criterion.commercialReception || "ANY",
                  commercialKitchen: criterion.commercialKitchen || "ANY",
                  commercialCanteen: criterion.commercialCanteen || "ANY",
                  commercialSocialRooms: criterion.commercialSocialRooms || "ANY",
                  commercialStorageRoom: criterion.commercialStorageRoom || "ANY",
                  commercialBasement: criterion.commercialBasement || "ANY",
                  commercialServerRoom: criterion.commercialServerRoom || "ANY",
                  commercialPassengerElevator: criterion.commercialPassengerElevator || "ANY",
                  commercialFreightElevator: criterion.commercialFreightElevator || "ANY",
                  commercialLiftingPlatforms: criterion.commercialLiftingPlatforms || "ANY",
                  commercialOutdoorStorage: criterion.commercialOutdoorStorage || "ANY",
                  commercialLoadingRamp: criterion.commercialLoadingRamp || "ANY",
                  commercialGroundLevelDelivery: criterion.commercialGroundLevelDelivery || "ANY",
                  commercialRollerShutterDoors: criterion.commercialRollerShutterDoors || "ANY",
                  commercialHeavyDutyFloor: criterion.commercialHeavyDutyFloor || "ANY",
                  commercialSalesArea: criterion.commercialSalesArea || "ANY",
                  commercialShopWindow: criterion.commercialShopWindow || "ANY",
                  commercialAirConditioning: criterion.commercialAirConditioning || "ANY",
                  commercialVentilation: criterion.commercialVentilation || "ANY",
                  commercialFiberOptic: criterion.commercialFiberOptic || "ANY",
                  commercialHighVoltage: criterion.commercialHighVoltage || "ANY",
                  commercialCompressedAir: criterion.commercialCompressedAir || "ANY",
                  commercialEmergencyPower: criterion.commercialEmergencyPower || "ANY",
                  commercialPhotovoltaics: criterion.commercialPhotovoltaics || "ANY",
                  commercialColdRooms: criterion.commercialColdRooms || "ANY",
                  commercialFreezerRooms: criterion.commercialFreezerRooms || "ANY",
                  commercialFloorDrains: criterion.commercialFloorDrains || "ANY",
                  commercialOilSeparator: criterion.commercialOilSeparator || "ANY",
                  commercialGreaseSeparator: criterion.commercialGreaseSeparator || "ANY",
                  commercialSecuritySystem: criterion.commercialSecuritySystem || "ANY",
                  commercialAlarmSystem: criterion.commercialAlarmSystem || "ANY",
                  commercialVideoSurveillance: criterion.commercialVideoSurveillance || "ANY",
                  commercialSprinklerSystem: criterion.commercialSprinklerSystem || "ANY",
                  commercialFireProtection: criterion.commercialFireProtection || "ANY",
                  commercialCrane: criterion.commercialCrane || "ANY",
                  commercialBridgeCrane: criterion.commercialBridgeCrane || "ANY",
                  commercialSwingCrane: criterion.commercialSwingCrane || "ANY",
                  socialRooms: criterion.socialRooms || "ANY",
                  separateToilets: criterion.separateToilets || null,
                  storageArea: criterion.storageArea
                    ? new Prisma.Decimal(criterion.storageArea)
                    : null,
                  totalUsableArea: criterion.totalUsableArea
                    ? new Prisma.Decimal(criterion.totalUsableArea)
                    : null,
                  locationType: criterion.locationType || null,
                  kindergarten: criterion.kindergarten || "ANY",
                  daycare: criterion.daycare || "ANY",
                  primarySchool: criterion.primarySchool || "ANY",
                  secondarySchools: criterion.secondarySchools || "ANY",
                  garage: criterion.garage || "ANY",
                  parkingSpace: criterion.parkingSpace || "ANY",
                  carport: criterion.carport || "ANY",
                  undergroundParking: criterion.undergroundParking || "ANY",
                  duplexParking: criterion.duplexParking || "ANY",
                  parkingCount: criterion.parkingCount
                    ? Number(criterion.parkingCount)
                    : null,
                  balcony: criterion.balcony || "ANY",
                  terrace: criterion.terrace || "ANY",
                  fittedKitchen: criterion.fittedKitchen || "ANY",
                  elevator: criterion.elevator || "ANY",
                  basement: criterion.basement || "ANY",
                  underfloorHeating: criterion.underfloorHeating || "ANY",
                  airConditioning: criterion.airConditioning || "ANY",
                  daylightBathroom: criterion.daylightBathroom || "ANY",
                  guestToilet: criterion.guestToilet || "ANY",
                  separateToilet: criterion.separateToilet || "ANY",
                  bathTubAndToilet: criterion.bathTubAndToilet || "ANY",
                  showerAndToilet: criterion.showerAndToilet || "ANY",
                  bathTubAndShower: criterion.bathTubAndShower || "ANY",
                  secondBathroom: criterion.secondBathroom || "ANY",
                  smartHome: criterion.smartHome || "ANY",
                  electricShutters: criterion.electricShutters || "ANY",
                  intercom: criterion.intercom || "ANY",
                  videoIntercom: criterion.videoIntercom || "ANY",
                  parquet: criterion.parquet || "ANY",
                  otherEquipment: criterion.otherEquipment || null,
                  barrierFree: criterion.barrierFree || "ANY",
                  publicTransport: criterion.publicTransport || "ANY",
                  convenientTraffic: criterion.convenientTraffic || "ANY",
                  garden: criterion.garden || "ANY",
                  playground: criterion.playground || "ANY",
                  leisureActivities: criterion.leisureActivities || "ANY",
                  doctors: criterion.doctors || "ANY",
                  pharmacies: criterion.pharmacies || "ANY",
                  dailyNeeds: criterion.dailyNeeds || "ANY",
                })
              ),
            },
          },
        });
      }

      return tx.contact.findUniqueOrThrow({
        where: { id: newContact.id },
        include: {
          searchProfile: {
            include: {
              criteria: true,
              locations: true,
            },
          },
          propertyOwnerships: {
            include: {
              property: true,
            },
          },
        },
      });
    });

    return NextResponse.json(formatContact(contact));
  } catch (error) {
    console.error("Fehler beim Bearbeiten des Kontakts:", error);

    return NextResponse.json(
      { error: "Kontakt konnte nicht bearbeitet werden." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Bitte zuerst anmelden." },
        { status: 401 }
      );
    }

    const body = await request.json();

    if (!body.id) {
      return NextResponse.json(
        { error: "Kontakt-ID fehlt." },
        { status: 400 }
      );
    }

    const existingContact = await prisma.contact.findUnique({
      where: { id: body.id },
    });

    if (!existingContact) {
      return NextResponse.json(
        { error: "Kontakt wurde nicht gefunden." },
        { status: 404 }
      );
    }

    const kind = ["PERSON", "CAPITAL_INVESTOR", "INVESTOR", "COMPANY"].includes(body.kind)
      ? body.kind
      : "PERSON";

  const contact = await prisma.$transaction(async (tx) => {
  const updatedContact = await tx.contact.update({
    where: { id: body.id },
    data: {
      kind,
      firstName: kind === "PERSON" ? body.firstName.trim() : null,
      lastName: kind === "PERSON" ? body.lastName.trim() : null,
      companyName: kind === "COMPANY" ? body.companyName.trim() : null,
      legalForm: body.legalForm?.trim() || null,
      salutation: body.salutation?.trim() || null,
      title: body.title?.trim() || null,
      dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
      type: typeToDatabase[body.type],
      roles: body.roles || [],
      email: body.email?.trim() || null,
      phone: body.phone?.trim() || null,
      street: body.street?.trim() || null,
      houseNumber: body.houseNumber?.trim() || null,
      postalCode: body.postalCode?.trim() || null,
      city: body.city?.trim() || null,
      notes: body.notes?.trim() || null,
      employeeName: body.employee?.trim() || "Nicht zugewiesen",
    },
  });

  const hasSearchProfile = body.roles?.some((role: string) =>
    ["INTERESTED", "INTERESTED_FEMALE", "CAPITAL_INVESTOR", "INVESTOR"].includes(role)
  );
  
if (hasSearchProfile) {
  await tx.searchProfile.upsert({
    where: { contactId: body.id },
    create: {
      contactId: body.id,
      financingChecked: body.financingChecked || "PENDING",
      financingInquiryWanted: body.financingInquiryWanted || false,
      equityUsed: body.equityUsed || false,
      equityAmount: body.equityAmount ? Number(body.equityAmount) : null,
      householdSize: body.householdSize ? Number(body.householdSize) : null,
      childrenCount: body.childrenCount ? Number(body.childrenCount) : null,
      physicalLimitations: body.physicalLimitations ?? false,
      physicalLimitationsDetails: body.physicalLimitationsDetails?.trim() || null,
      moveInTime: body.moveInTime || null,
      notes: body.notes || null,
      propertyTypes: body.propertyTypes || [],
    },
    update: {
      financingChecked: body.financingChecked || "PENDING",
      financingInquiryWanted: body.financingInquiryWanted || false,
      equityUsed: body.equityUsed || false,
      equityAmount: body.equityAmount ? Number(body.equityAmount) : null,
      householdSize: body.householdSize ? Number(body.householdSize) : null,
      childrenCount: body.childrenCount ? Number(body.childrenCount) : null,
      moveInTime: body.moveInTime || null,
      notes: body.notes || null,
      propertyTypes: body.propertyTypes || [],
    },
  });

  const searchProfile = await tx.searchProfile.findUniqueOrThrow({
    where: { contactId: body.id },
  });

  await tx.searchLocation.deleteMany({
    where: { searchProfileId: searchProfile.id },
  });

  await tx.searchCriteria.deleteMany({
    where: { searchProfileId: searchProfile.id },
  });

  await tx.searchLocation.createMany({
    data: (body.searchCities || []).map((city: string) => ({
      searchProfileId: searchProfile.id,
      city,
      radiusKm: body.searchRadius ? Number(body.searchRadius) : null,
    })),
  });

  await tx.searchCriteria.createMany({
    data: Object.entries(body.searchCriteria || {}).map(
      ([propertyType, criterion]: [string, any]) => ({
        searchProfileId: searchProfile.id,
        propertyType: propertyType as any,
        maxPrice: criterion.maxPrice ? Number(criterion.maxPrice) : null,
        minLivingArea: criterion.minLivingArea
          ? Number(criterion.minLivingArea)
          : null,
        commercialUsableArea: criterion.commercialUsableArea
          ? Number(criterion.commercialUsableArea)
          : null,
        commercialProductionArea: criterion.commercialProductionArea
          ? Number(criterion.commercialProductionArea)
          : null,
        commercialStorageArea: criterion.commercialStorageArea
          ? Number(criterion.commercialStorageArea)
          : null,

        // Grundstück
        landType: criterion.landType || null,
        landArea: criterion.landArea
          ? new Prisma.Decimal(criterion.landArea)
          : null,
        landDevelopment: criterion.landDevelopment || null,
        landBuildability: criterion.landBuildability || [],
        landFeatures: criterion.landFeatures || [],
        landLocation: criterion.landLocation || [],
        landAccess: criterion.landAccess || null,
        landRightOfWay: criterion.landRightOfWay || null,

        // Gewerbe – Sozialräume
        commercialBreakRoom: criterion.commercialBreakRoom || "ANY",
        commercialLounge: criterion.commercialLounge || "ANY",
        commercialChangingRooms: criterion.commercialChangingRooms || "ANY",
        commercialToilets: criterion.commercialToilets || "ANY",
        commercialWashrooms: criterion.commercialWashrooms || "ANY",
        commercialShowers: criterion.commercialShowers || "ANY",

        rooms: criterion.rooms || [],
        desiredLocations: criterion.desiredLocations || [],
        houseSubType: criterion.houseSubType || null,
        apartmentSubType: criterion.apartmentSubType || null,
        locationType: criterion.locationType || null,
        kindergarten: criterion.kindergarten || "ANY",
        daycare: criterion.daycare || "ANY",
        primarySchool: criterion.primarySchool || "ANY",
        secondarySchools: criterion.secondarySchools || "ANY",
        garage: criterion.garage || "ANY",
        parkingSpace: criterion.parkingSpace || "ANY",
        carport: criterion.carport || "ANY",
        undergroundParking: criterion.undergroundParking || "ANY",
        duplexParking: criterion.duplexParking || "ANY",
        parkingCount: criterion.parkingCount
          ? Number(criterion.parkingCount)
          : null,
        balcony: criterion.balcony || "ANY",
        terrace: criterion.terrace || "ANY",
        fittedKitchen: criterion.fittedKitchen || "ANY",
        elevator: criterion.elevator || "ANY",
        basement: criterion.basement || "ANY",
        underfloorHeating: criterion.underfloorHeating || "ANY",
        airConditioning: criterion.airConditioning || "ANY",
        daylightBathroom: criterion.daylightBathroom || "ANY",
        guestToilet: criterion.guestToilet || "ANY",
        separateToilet: criterion.separateToilet || "ANY",
        bathTubAndToilet: criterion.bathTubAndToilet || "ANY",
        showerAndToilet: criterion.showerAndToilet || "ANY",
        bathTubAndShower: criterion.bathTubAndShower || "ANY",
        secondBathroom: criterion.secondBathroom || "ANY",
        smartHome: criterion.smartHome || "ANY",
        electricShutters: criterion.electricShutters || "ANY",
        intercom: criterion.intercom || "ANY",
        videoIntercom: criterion.videoIntercom || "ANY",
        parquet: criterion.parquet || "ANY",
        otherEquipment: criterion.otherEquipment || null,
        barrierFree: criterion.barrierFree || "ANY",
        publicTransport: criterion.publicTransport || "ANY",
        convenientTraffic: criterion.convenientTraffic || "ANY",
        garden: criterion.garden || "ANY",
        playground: criterion.playground || "ANY",
        leisureActivities: criterion.leisureActivities || "ANY",
        doctors: criterion.doctors || "ANY",
        pharmacies: criterion.pharmacies || "ANY",
        dailyNeeds: criterion.dailyNeeds || "ANY",
      })
    ),
  });
}

  return tx.contact.findUniqueOrThrow({
    where: { id: updatedContact.id },
    include: {
      searchProfile: {
        include: {
          criteria: true,
          locations: true,
        },
      },
      propertyOwnerships: {
        include: {
          property: true,
        },
      },
    },
  });
});

    return NextResponse.json(formatContact(contact));
  } catch (error) {
    console.error("Fehler beim Bearbeiten des Kontakts:", error);

    return NextResponse.json(
      { error: "Kontakt konnte nicht bearbeitet werden." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Bitte zuerst anmelden." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Kontakt-ID fehlt." },
        { status: 400 }
      );
    }

    const contact = await prisma.contact.findUnique({
      where: { id },
      include: {
        propertyOwnerships: true,
        propertyInterests: true,
        documents: true,
        companyContacts: true,
        contactCompanies: true,
      },
    });

    if (!contact) {
      return NextResponse.json(
        { error: "Kontakt wurde nicht gefunden." },
        { status: 404 }
      );
    }

    const hasLinks =
      contact.propertyOwnerships.length > 0 ||
      contact.propertyInterests.length > 0 ||
      contact.documents.length > 0;

    if (hasLinks) {
      return NextResponse.json(
        {
          error:
            "Dieser Kontakt ist noch mit Immobilien, Interessenten, Dokumenten oder Unternehmen verknüpft und kann deshalb nicht gelöscht werden.",
        },
        { status: 409 }
      );
    }

    await prisma.contact.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Kontakt wurde gelöscht.",
    });
  } catch (error) {
    console.error("Fehler beim Löschen des Kontakts:", error);

    return NextResponse.json(
      { error: "Kontakt konnte nicht gelöscht werden." },
      { status: 500 }
    );
  }
}
        