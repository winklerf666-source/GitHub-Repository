import { NextResponse } from "next/server";
import { PropertyType, PropertyStatus } from "@prisma/client";
import { prisma } from "../../../lib/prisma";
import { getCurrentUser } from "../../../lib/auth";

const typeToDb: Record<string, PropertyType> = {
  Wohnungen: "APARTMENT",
  Wohnung: "APARTMENT",
  Häuser: "HOUSE",
  Haus: "HOUSE",
  "Gemischt genutzte Immobilien": "MIXED_USE",
  Gewerbeimmobilien: "COMMERCIAL",
  Gewerbe: "COMMERCIAL",
  "Landwirtschaftliche Immobilien": "AGRICULTURAL",
  Grundstücke: "LAND",
  Grundstück: "LAND",
  Sonstige: "OTHER",
};

const typeToLabel: Record<PropertyType, string> = {
  APARTMENT: "Wohnungen",
  HOUSE: "Häuser",
  MIXED_USE: "Gemischt genutzte Immobilien",
  COMMERCIAL: "Gewerbeimmobilien",
  AGRICULTURAL: "Landwirtschaftliche Immobilien",
  LAND: "Grundstücke",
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

function formatProperty(property: {
  id: string;
  title: string;
  propertyType: PropertyType;
  propertySubType: string | null;
  developmentStatus: string | null;
  status: PropertyStatus;
  description: string | null;
  street: string | null;
  postalCode: string | null;
  city: string | null;
  price: unknown;
  livingArea: unknown;
  rooms: unknown;
  employeeName: string;
  createdAt: Date;
  images?: {
    id: string;
    fileName: string;
    contentType: string;
    altText: string | null;
    sortOrder: number;
  }[];
  owners?: {
    id: string;
    contactId: string;
    sharePercent: unknown;
    consentReceivedAt: Date | null;
    signedAt: Date | null;
    contact: {
      id: string;
      kind: string;
      salutation: string | null;
      firstName: string | null;
      lastName: string | null;
      companyName: string | null;
      phone: string | null;
      email: string | null;
      street: string | null;
      postalCode: string | null;
      city: string | null;
    };
  }[];
}) {
  return {
    id: property.id,
    title: property.title,
    propertyType: typeToLabel[property.propertyType],
    propertySubType: property.propertySubType,
    developmentStatus: property.developmentStatus,
    status: statusToLabel[property.status],
    description: property.description,
    street: property.street,
    postalCode: property.postalCode,
    city: property.city,
    price: property.price != null ? Number(property.price) : null,
    livingArea:
      property.livingArea != null ? Number(property.livingArea) : null,
    rooms: property.rooms != null ? Number(property.rooms) : null,
    employee: property.employeeName,
    createdAt: property.createdAt,
    images: property.images ?? [],
    owners: (property.owners ?? []).map((owner) => ({
      id: owner.id,
      contactId: owner.contactId,
      sharePercent: Number(owner.sharePercent),
      consentReceivedAt: owner.consentReceivedAt,
      signedAt: owner.signedAt,
      contact: owner.contact,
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

    let where = {};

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
          orderBy: {
            sortOrder: "asc",
          },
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

    return NextResponse.json(properties.map(formatProperty), {
  headers: {
    "X-User-Role": user.role,
  },
});
  } catch (error) {
    console.error("Fehler beim Laden der Immobilien:", error);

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
    const owners = Array.isArray(body.owners) ? body.owners : [];

    if (owners.length === 0) {
      return NextResponse.json(
        { error: "Bitte trage mindestens einen Eigentümer ein." },
        { status: 400 }
      );
    }

    const totalShare = owners.reduce(
      (sum: number, owner: any) => sum + Number(owner.sharePercent || 0),
      0
    );

    if (
      owners.some(
        (owner: any) =>
          !Number.isFinite(Number(owner.sharePercent)) ||
          Number(owner.sharePercent) <= 0 ||
          (owner.kind === "COMPANY"
            ? !String(owner.companyName || "").trim()
            : !String(owner.lastName || "").trim())
      ) ||
      Math.round(totalShare * 100) !== 10000
    ) {
      return NextResponse.json(
        {
          error:
            "Bitte prüfe die Eigentümernamen und Anteile. Die Eigentumsanteile müssen zusammen genau 100 % ergeben.",
        },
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
          title: body.title.trim(),
          propertyType,
          propertySubType: body.propertySubType || null,
          developmentStatus: body.developmentStatus || null,
          status,
          description: body.description || null,
          street: body.street || null,
          postalCode: body.postalCode || null,
          city: body.city || null,
          price:
            body.price !== "" && body.price != null
              ? String(body.price)
              : null,
          livingArea:
            body.livingArea !== "" && body.livingArea != null
              ? String(body.livingArea)
              : null,
          rooms:
            body.rooms !== "" && body.rooms != null
              ? String(body.rooms)
              : null,
          employeeId,
          employeeName,
        },
      });

      for (const owner of owners) {
        let contactId = owner.contactId;

        if (!contactId || contactId === "NEW") {
          const kind = owner.kind === "COMPANY" ? "COMPANY" : "PERSON";

          const contact = await tx.contact.create({
            data: {
              kind,
              type: "SELLER",
              firstName:
                kind === "PERSON" ? owner.firstName?.trim() || null : null,
              lastName:
                kind === "PERSON" ? owner.lastName?.trim() || null : null,
              companyName:
                kind === "COMPANY" ? owner.companyName?.trim() || null : null,
              salutation: owner.salutation?.trim() || null,
              phone: owner.phone?.trim() || null,
              email: owner.email?.trim() || null,
              street: owner.street?.trim() || null,
              postalCode: owner.postalCode?.trim() || null,
              city: owner.city?.trim() || null,
              employeeName,
              employeeId,
            },
          });

          contactId = contact.id;
        }

        await tx.propertyOwner.create({
          data: {
            propertyId: newProperty.id,
            contactId,
            sharePercent: String(owner.sharePercent),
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
    console.error("Fehler beim Speichern der Immobilie:", error);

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

    const existingProperty = await getAccessibleProperty(body.id, user);

    if (!existingProperty) {
      return NextResponse.json(
        { error: "Immobilie nicht gefunden oder keine Berechtigung." },
        { status: 404 }
      );
    }

    const owners = Array.isArray(body.owners) ? body.owners : null;

    if (owners !== null) {
      if (owners.length === 0) {
        return NextResponse.json(
          { error: "Bitte trage mindestens einen Eigentümer ein." },
          { status: 400 }
        );
      }

      const totalShare = owners.reduce(
        (sum: number, owner: any) =>
          sum + Number(owner.sharePercent || 0),
        0
      );

      if (
        owners.some(
          (owner: any) =>
            !Number.isFinite(Number(owner.sharePercent)) ||
            Number(owner.sharePercent) <= 0 ||
            (owner.kind === "PERSON"
              ? !owner.lastName?.trim()
              : !owner.companyName?.trim())
        ) ||
        Math.round(totalShare * 100) !== 10000
      ) {
        return NextResponse.json(
          {
            error:
              "Bitte prüfe die Eigentümernamen und Anteile. Die Anteile müssen zusammen genau 100 % ergeben.",
          },
          { status: 400 }
        );
      }
    }

    const data: {
      title?: string;
      propertyType?: PropertyType;
      propertySubType?: string | null;
      developmentStatus?: string | null;
      status?: PropertyStatus;
      description?: string | null;
      street?: string | null;
      postalCode?: string | null;
      city?: string | null;
      price?: string | null;
      livingArea?: string | null;
      rooms?: string | null;
      employeeName?: string;
    } = {};

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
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

    if (body.propertySubType !== undefined) {
      data.propertySubType = body.propertySubType || null;
    }

    if (body.developmentStatus !== undefined) {
      data.developmentStatus = body.developmentStatus || null;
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

    if (body.description !== undefined) {
      data.description = body.description || null;
    }

    if (body.street !== undefined) data.street = body.street || null;
    if (body.postalCode !== undefined) {
      data.postalCode = body.postalCode || null;
    }
    if (body.city !== undefined) data.city = body.city || null;

    if (body.price !== undefined) {
      data.price =
        body.price !== "" && body.price != null
          ? String(body.price)
          : null;
    }

    if (body.livingArea !== undefined) {
      data.livingArea =
        body.livingArea !== "" && body.livingArea != null
          ? String(body.livingArea)
          : null;
    }

    if (body.rooms !== undefined) {
      data.rooms =
        body.rooms !== "" && body.rooms != null
          ? String(body.rooms)
          : null;
    }

    if (isManager(user.role) && body.employee !== undefined) {
      data.employeeName = body.employee || "Nicht zugewiesen";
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
            const kind =
              owner.kind === "COMPANY" ? "COMPANY" : "PERSON";

            const contact = await tx.contact.create({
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
                email: owner.email?.trim() || null,
                street: owner.street?.trim() || null,
                postalCode: owner.postalCode?.trim() || null,
                city: owner.city?.trim() || null,
                employeeName: existingProperty.employeeName,
                employeeId: existingProperty.employeeId,
              },
            });

            contactId = contact.id;
          }

          if (linkedContactIds.includes(contactId)) {
            throw new Error(
              "Ein Eigentümer wurde mehrfach eingetragen."
            );
          }

          linkedContactIds.push(contactId);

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
              sharePercent: String(owner.sharePercent),
            },
            update: {
              sharePercent: String(owner.sharePercent),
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
    console.error("Fehler beim Bearbeiten der Immobilie:", error);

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

    console.error("Fehler beim Löschen der Immobilie:", error);

    return NextResponse.json(
      { error: "Immobilie konnte nicht gelöscht werden." },
      { status: 500 }
    );
  }
}
