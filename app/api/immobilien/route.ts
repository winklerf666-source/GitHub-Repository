import { NextResponse } from "next/server";
import {
  PropertyType,
  PropertyStatus,
  OwnershipRelation,
} from "@prisma/client";
import { prisma } from "../../../lib/prisma";
import { getCurrentUser } from "../../../lib/auth";

const typeToDb: Record<string, PropertyType> = {
  Wohnung: "APARTMENT",
  Wohnungen: "APARTMENT",
  Haus: "HOUSE",
  Häuser: "HOUSE",
  "Wohn- und Geschäftshaus": "MIXED_USE",
  "Gemischt genutzte Immobilien": "MIXED_USE",
  Gewerbe: "COMMERCIAL",
  Gewerbeimmobilien: "COMMERCIAL",
  Grundstück: "LAND",
  Grundstücke: "LAND",
  Sonstige: "OTHER",
  "Landwirtschaftliche Immobilien": "AGRICULTURAL",
};

const typeToLabel: Record<PropertyType, string> = {
  APARTMENT: "Wohnung",
  HOUSE: "Haus",
  MIXED_USE: "Wohn- und Geschäftshaus",
  COMMERCIAL: "Gewerbe",
  AGRICULTURAL: "Sonstige",
  LAND: "Grundstück",
  OTHER: "Sonstige",
};

const statusToDb: Record<string, PropertyStatus> = {
  Entwurf: "DRAFT",
  Aktiv: "ACTIVE",
  Reserviert: "RESERVED",
  Verkauft: "SOLD",
  Vermietet: "RENTED",
  Archiviert: "ARCHIVED",
};

const statusToLabel: Record<PropertyStatus, string> = {
  DRAFT: "Entwurf",
  ACTIVE: "Aktiv",
  RESERVED: "Reserviert",
  SOLD: "Verkauft",
  RENTED: "Vermietet",
  ARCHIVED: "Archiviert",
};

const isManager = (role: string) =>
  role === "ADMIN" || role === "MANAGEMENT";

const decimalFields = [
  "price",
  "coldRent",
  "ancillaryCosts",
  "warmRent",
  "commission",
  "livingArea",
  "usableArea",
  "plotArea",
  "rooms",
  "commercialArea",
  "grz",
  "gfz",
  "buildingArea",
];

const stringFields = [
  "title",
  "propertySubType",
  "developmentStatus",
  "marketingType",
  "description",
  "specialFeatures",
  "street",
  "houseNumber",
  "postalCode",
  "city",
  "district",
  "countryCode",
  "condition",
  "commercialUse",
  "buildability",
  "buildingMethod",
  "localCourt",
  "landRegisterOf",
  "landRegisterSheet",
  "cadastralDistrict",
  "fieldNumber",
  "parcelNumber",
  "kitchenType",
  "rollerShutterMaterial",
];

const integerFields = [
  "bathrooms",
  "floors",
  "yearBuilt",
  "lastModernization",
  "commercialUnits",
  "residentialUnits",
];

const booleanFields = [
  "shortTermBuildable",
  "buildingPermitAvailable",
  "fittedKitchen",
  "rollerShutters",
];

const arrayFields = [
  "floorCoverings",
  "windowMaterials",
  "glazingTypes",
];

// Eigentumsanteile prüfen
function getOwnerShareError(owners: any[]) {
  let total = 0;

  for (const owner of owners) {
    const raw = owner.sharePercent;

    if (raw === "" || raw == null) {
      continue;
    }

    const value = String(raw).trim().replace(",", ".");

    if (!/^\d+(\.\d{1,2})?$/.test(value)) {
      return "Bitte gib einen gültigen Eigentumsanteil mit maximal zwei Nachkommastellen ein.";
    }

    const share = Number(value);

    if (
      !Number.isFinite(share) ||
      share < 0 ||
      share > 100
    ) {
      return "Ein einzelner Eigentumsanteil muss zwischen 0 und 100 % liegen.";
    }

    total += share;
  }

  if (total > 100.000001) {
    return `Die Summe der Eigentumsanteile beträgt ${total.toLocaleString("de-DE")} %. Erlaubt sind höchstens 100 %.`;
  }

  return null;
}

// Eigentumsanteil in einen speicherbaren Wert umwandeln
function parseOwnerSharePercent(value: any): number | null {
  if (value === "" || value == null) {
    return null;
  }

  return Number(String(value).trim().replace(",", "."));
}

function buildPropertyData(body: any) {
  const data: Record<string, any> = {};

  for (const field of stringFields) {
    if (body[field] !== undefined) {
      data[field] =
        body[field] === "" ? null : body[field];
    }
  }

  for (const field of decimalFields) {
    if (body[field] !== undefined) {
      data[field] =
        body[field] !== "" && body[field] != null
          ? String(body[field])
          : null;
    }
  }

  for (const field of integerFields) {
    if (body[field] !== undefined) {
      data[field] =
        body[field] !== "" && body[field] != null
          ? Number(body[field])
          : null;
    }
  }

  for (const field of booleanFields) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }

  for (const field of arrayFields) {
    if (body[field] !== undefined) {
      data[field] = Array.isArray(body[field])
        ? body[field]
        : [];
    }
  }

  if (body.ownershipRelation !== undefined) {
    const allowed = Object.values(OwnershipRelation);

    if (
      body.ownershipRelation !== null &&
      !allowed.includes(body.ownershipRelation)
    ) {
      throw new Error("Ungültiges Eigentumsverhältnis.");
    }

    data.ownershipRelation =
      body.ownershipRelation || null;
  }

  return data;
}

function formatProperty(property: any) {
  return {
    ...property,
    propertyType: typeToLabel[property.propertyType],
    status: statusToLabel[property.status],
    price:
      property.price != null
        ? Number(property.price)
        : null,
    livingArea:
      property.livingArea != null
        ? Number(property.livingArea)
        : null,
    rooms:
      property.rooms != null
        ? Number(property.rooms)
        : null,
    employee: property.employeeName,
    owners: (property.owners ?? []).map((owner: any) => ({
      id: owner.id,
      contactId: owner.contactId,
      contact: owner.contact,
      sharePercent:
        owner.sharePercent != null
          ? Number(owner.sharePercent)
          : null,
      notes: owner.notes,
    })),
  };
}

async function getEmployee(userId: string) {
  return prisma.employee.findUnique({
    where: { userId },
  });
}

async function getAccessibleProperty(
  id: string,
  user: { id: string; role: string }
) {
  if (isManager(user.role)) {
    return prisma.property.findUnique({
      where: { id },
    });
  }

  const employee = await getEmployee(user.id);

  if (!employee) {
    return null;
  }

  return prisma.property.findFirst({
    where: {
      id,
      employeeId: employee.id,
    },
  });
}

// Neue Eigentümerkontakte anlegen
async function createOwnerContact(
  tx: any,
  owner: any,
  employeeId: string | null,
  employeeName: string
) {
  const kind = owner.kind === "COMPANY" ? "COMPANY" : "PERSON";

  return tx.contact.create({
    data: {
      kind,
      type: "SELLER",
      firstName:
        kind === "PERSON"
          ? owner.firstName?.trim() || null
          : null,
      lastName:
        kind === "PERSON"
          ? owner.lastName?.trim() || null
          : null,
      companyName:
        kind === "COMPANY"
          ? owner.companyName?.trim() || null
          : null,
      salutation: owner.salutation?.trim() || null,

      phone: owner.phone?.trim() || null,
      phoneBusiness: owner.phoneBusiness?.trim() || null,
      mobile: owner.mobile?.trim() || null,
      availabilityFrom: owner.availabilityFrom || null,
      availabilityTo: owner.availabilityTo || null,
      email: owner.email?.trim() || null,

      street: owner.street?.trim() || null,
      postalCode: owner.postalCode?.trim() || null,
      city: owner.city?.trim() || null,

      employeeName,
      employeeId,
    },
  });
}

// Bestehende Eigentümerkontakte aktualisieren
async function updateOwnerContact(
  tx: any,
  owner: any,
  contactId: string
) {
  const kind = owner.kind === "COMPANY" ? "COMPANY" : "PERSON";

  return tx.contact.update({
    where: { id: contactId },
    data: {
      kind,
      firstName:
        kind === "PERSON"
          ? owner.firstName?.trim() || null
          : null,
      lastName:
        kind === "PERSON"
          ? owner.lastName?.trim() || null
          : null,
      companyName:
        kind === "COMPANY"
          ? owner.companyName?.trim() || null
          : null,
      salutation: owner.salutation?.trim() || null,

      phone: owner.phone?.trim() || null,
      phoneBusiness: owner.phoneBusiness?.trim() || null,
      mobile: owner.mobile?.trim() || null,
      availabilityFrom: owner.availabilityFrom || null,
      availabilityTo: owner.availabilityTo || null,
      email: owner.email?.trim() || null,

      street: owner.street?.trim() || null,
      postalCode: owner.postalCode?.trim() || null,
      city: owner.city?.trim() || null,
    },
  });
}

// Immobilien laden
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Bitte zuerst anmelden." },
        { status: 401 }
      );
    }

    let where: any = {};

    if (!isManager(user.role)) {
      const employee = await getEmployee(user.id);

      if (!employee) {
        return NextResponse.json(
          { error: "Kein Mitarbeiterkonto gefunden." },
          { status: 403 }
        );
      }

      where = { employeeId: employee.id };
    }

    const properties = await prisma.property.findMany({
      where,
      include: {
        images: {
          orderBy: { sortOrder: "asc" },
          select: {
            id: true,
            fileName: true,
            contentType: true,
            altText: true,
            sortOrder: true,
          },
        },
        owners: {
          include: {
            contact: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      properties.map(formatProperty),
      {
        headers: {
          "X-User-Role": user.role,
        },
      }
    );
  } catch (error) {
    console.error(
      "Fehler beim Laden der Immobilien:",
      error
    );

    return NextResponse.json(
      { error: "Immobilien konnten nicht geladen werden." },
      { status: 500 }
    );
  }
}

// Neue Immobilie anlegen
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
    const owners = Array.isArray(body.owners)
      ? body.owners
      : [];

    if (owners.length === 0) {
      return NextResponse.json(
        { error: "Bitte trage mindestens einen Eigentümer ein." },
        { status: 400 }
      );
    }

    if (
      !owners.every(
        (owner: any) =>
          owner.contactId ||
          (owner.kind === "COMPANY"
            ? String(owner.companyName || "").trim()
            : String(owner.lastName || "").trim())
      )
    ) {
      return NextResponse.json(
        { error: "Bitte prüfe die Eigentümerangaben." },
        { status: 400 }
      );
    }

    const shareError = getOwnerShareError(owners);

    if (shareError) {
      return NextResponse.json(
        { error: shareError },
        { status: 400 }
      );
    }

    const propertyType = typeToDb[body.propertyType];
    const status = statusToDb[body.status || "Entwurf"];

    if (!propertyType || !status) {
      return NextResponse.json(
        { error: "Immobilientyp oder Status ist ungültig." },
        { status: 400 }
      );
    }

    let employeeId: string | null = null;
    let employeeName = body.employee || "Nicht zugewiesen";

    if (!isManager(user.role)) {
      const employee = await getEmployee(user.id);

      if (!employee) {
        return NextResponse.json(
          { error: "Kein Mitarbeiterkonto gefunden." },
          { status: 403 }
        );
      }

      employeeId = employee.id;
      employeeName = `${employee.firstName} ${employee.lastName}`;
    }

    const property = await prisma.$transaction(async (tx) => {
      const newProperty = await tx.property.create({
        data: {
          title: String(body.title || "").trim(),
          propertyType,
          status,
          ...buildPropertyData(body),
          employeeId,
          employeeName,
        },
      });

      const linkedContactIds: string[] = [];

      for (const owner of owners) {
        let contactId = owner.contactId;

        if (!contactId || contactId === "NEW") {
          const contact = await createOwnerContact(
            tx,
            owner,
            employeeId,
            employeeName
          );

          contactId = contact.id;
        }

        if (linkedContactIds.includes(contactId)) {
          throw new Error(
            "Ein Eigentümer wurde mehrfach eingetragen."
          );
        }

        linkedContactIds.push(contactId);

        await tx.propertyOwner.create({
          data: {
            propertyId: newProperty.id,
            contactId,
            sharePercent: parseOwnerSharePercent(
              owner.sharePercent
            ),
            notes: owner.notes || null,
          },
        });
      }

      return tx.property.findUniqueOrThrow({
        where: { id: newProperty.id },
        include: {
          images: {
            orderBy: { sortOrder: "asc" },
            select: {
              id: true,
              fileName: true,
              contentType: true,
              altText: true,
              sortOrder: true,
            },
          },
          owners: {
            include: {
              contact: true,
            },
          },
        },
      });
    });

    return NextResponse.json(formatProperty(property), {
      status: 201,
    });
  } catch (error) {
    console.error(
      "Fehler beim Speichern der Immobilie:",
      error
    );

    return NextResponse.json(
      { error: "Immobilie konnte nicht gespeichert werden." },
      { status: 500 }
    );
  }
}

// Immobilie bearbeiten und Status ändern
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

    if (!body.id || typeof body.id !== "string") {
      return NextResponse.json(
        { error: "Ungültige Immobilien-ID." },
        { status: 400 }
      );
    }

    const existingProperty = await getAccessibleProperty(
      body.id,
      user
    );

    if (!existingProperty) {
      return NextResponse.json(
        { error: "Immobilie nicht gefunden oder keine Berechtigung." },
        { status: 404 }
      );
    }

    const data: any = buildPropertyData(body);

    if (body.title !== undefined) {
      if (
        typeof body.title !== "string" ||
        !body.title.trim()
      ) {
        return NextResponse.json(
          { error: "Bitte gib einen gültigen Titel ein." },
          { status: 400 }
        );
      }

      data.title = body.title.trim();
    }

    if (body.propertyType !== undefined) {
      const propertyType = typeToDb[body.propertyType];

      if (!propertyType) {
        return NextResponse.json(
          { error: "Immobilientyp ist ungültig." },
          { status: 400 }
        );
      }

      data.propertyType = propertyType;
    }

    if (body.status !== undefined) {
      const status = statusToDb[body.status];

      if (!status) {
        return NextResponse.json(
          { error: "Status ist ungültig." },
          { status: 400 }
        );
      }

      data.status = status;
    }

    if (isManager(user.role) && body.employee !== undefined) {
      data.employeeName = body.employee || "Nicht zugewiesen";
    }

    const owners = Array.isArray(body.owners)
      ? body.owners
      : null;

    if (
      owners !== null &&
      (
        owners.length === 0 ||
        !owners.every(
          (owner: any) =>
            owner.contactId ||
            (owner.kind === "COMPANY"
              ? String(owner.companyName || "").trim()
              : String(owner.lastName || "").trim())
        )
      )
    ) {
      return NextResponse.json(
        { error: "Bitte prüfe die Eigentümerangaben." },
        { status: 400 }
      );
    }

    if (owners !== null) {
      const shareError = getOwnerShareError(owners);

      if (shareError) {
        return NextResponse.json(
          { error: shareError },
          { status: 400 }
        );
      }
    }

    const updatedProperty = await prisma.$transaction(async (tx) => {
      await tx.property.update({
        where: { id: body.id },
        data,
      });

      if (owners !== null) {
        const linkedContactIds: string[] = [];

        for (const owner of owners) {
          let contactId = owner.contactId;

          if (!contactId || contactId === "NEW") {
            const contact = await createOwnerContact(
              tx,
              owner,
              existingProperty.employeeId,
              existingProperty.employeeName
            );

            contactId = contact.id;
          } else {
            await updateOwnerContact(tx, owner, contactId);
          }

          if (linkedContactIds.includes(contactId)) {
            throw new Error(
              "Ein Eigentümer wurde mehrfach eingetragen."
            );
          }

          linkedContactIds.push(contactId);

          const sharePercent = parseOwnerSharePercent(
            owner.sharePercent
          );

          await tx.propertyOwner.upsert({
            where: {
              propertyId_contactId: {
                propertyId: body.id,
                contactId,
              },
            },
            create: {
              propertyId: body.id,
              contactId,
              sharePercent,
              notes: owner.notes || null,
            },
            update: {
              sharePercent,
              notes: owner.notes || null,
            },
          });
        }

        await tx.propertyOwner.deleteMany({
          where: {
            propertyId: body.id,
            contactId: {
              notIn: linkedContactIds,
            },
          },
        });
      }

      return tx.property.findUniqueOrThrow({
        where: { id: body.id },
        include: {
          images: {
            orderBy: { sortOrder: "asc" },
            select: {
              id: true,
              fileName: true,
              contentType: true,
              altText: true,
              sortOrder: true,
            },
          },
          owners: {
            include: {
              contact: true,
            },
          },
        },
      });
    });

    return NextResponse.json(formatProperty(updatedProperty));
  } catch (error) {
    console.error(
      "Fehler beim Bearbeiten der Immobilie:",
      error
    );

    return NextResponse.json(
      { error: "Immobilie konnte nicht bearbeitet werden." },
      { status: 500 }
    );
  }
}

// Immobilie löschen – nur ADMIN und MANAGEMENT
export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Bitte zuerst anmelden." },
        { status: 401 }
      );
    }

    if (!isManager(user.role)) {
      return NextResponse.json(
        { error: "Du hast keine Berechtigung, Immobilien zu löschen." },
        { status: 403 }
      );
    }

    const body = await request.json();

    if (!body.id || typeof body.id !== "string") {
      return NextResponse.json(
        { error: "Ungültige Immobilien-ID." },
        { status: 400 }
      );
    }

    await prisma.property.delete({
      where: { id: body.id },
    });

    return NextResponse.json({
      success: true,
      message: "Immobilie wurde gelöscht.",
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "Immobilie wurde nicht gefunden." },
        { status: 404 }
      );
    }

    console.error(
      "Fehler beim Löschen der Immobilie:",
      error
    );

    return NextResponse.json(
      { error: "Immobilie konnte nicht gelöscht werden." },
      { status: 500 }
    );
  }
}
