import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getCurrentUser } from "../../../lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Bitte zuerst anmelden." },
        { status: 401 }
      );
    }

    const profiles = await prisma.searchProfile.findMany({
      include: {
        contact: {
         include: {
           prospectActivities: true,
         },
        },
        employee: true,
        locations: true,
        criteria: true,
        persons: true,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    return NextResponse.json(profiles);
  } catch (error) {
    console.error("Fehler beim Laden der Interessenten:", error);

    return NextResponse.json(
      { error: "Interessenten konnten nicht geladen werden." },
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

    const allowedRoles = [
      "BUYER",
      "CAPITAL_INVESTOR",
      "INVESTOR",
    ];

    const roles = Array.isArray(body.roles)
      ? body.roles.filter((role: string) => allowedRoles.includes(role))
      : [];

    const profile = await prisma.$transaction(async (tx) => {
      let contactId = body.contactId;

      // Vorhandenen Kontakt übernehmen
      if (contactId) {
        const existingContact = await tx.contact.findUnique({
          where: { id: contactId },
        });

        if (!existingContact) {
          throw new Error("CONTACT_NOT_FOUND");
        }

        const existingProfile = await tx.searchProfile.findUnique({
          where: { contactId },
        });

        if (existingProfile) {
          throw new Error("PROFILE_ALREADY_EXISTS");
        }
      } else {
        // Neuen Kontakt anlegen
        const kind =
          body.kind === "COMPANY" ? "COMPANY" : "PERSON";

        if (
          (kind === "PERSON" && !body.lastName?.trim()) ||
          (kind === "COMPANY" && !body.companyName?.trim())
        ) {
          throw new Error("NAME_REQUIRED");
        }

        const contact = await tx.contact.create({
          data: {
            kind,
            firstName:
              kind === "PERSON"
                ? body.firstName?.trim() || null
                : null,
            lastName:
              kind === "PERSON"
                ? body.lastName?.trim() || null
                : null,
            companyName:
              kind === "COMPANY"
                ? body.companyName.trim()
                : null,
            legalForm: body.legalForm?.trim() || null,
            salutation: body.salutation?.trim() || null,
            title: body.title?.trim() || null,
            dateOfBirth: body.dateOfBirth
              ? new Date(body.dateOfBirth)
              : null,
            type: "OTHER",
            email: body.email?.trim() || null,
            phone: body.phone?.trim() || null,
            street: body.street?.trim() || null,
            postalCode: body.postalCode?.trim() || null,
            city: body.city?.trim() || null,
            notes: body.notes?.trim() || null,
            employeeName: "Nicht zugewiesen",
          },
        });

        contactId = contact.id;
      }

      // Suchprofil mit den ausgewählten Rollen anlegen
      return tx.searchProfile.create({
        data: {
          contactId,
          roles,
          status: "ACTIVE",
        },
        include: {
          contact: true,
          employee: true,
          locations: true,
          criteria: true,
          persons: true,
        },
      });
    });

    return NextResponse.json(profile, { status: 201 });
  } catch (error) {
    console.error("Fehler beim Anlegen des Interessenten:", error);

    if (error instanceof Error) {
      if (error.message === "CONTACT_NOT_FOUND") {
        return NextResponse.json(
          { error: "Der ausgewählte Kontakt wurde nicht gefunden." },
          { status: 404 }
        );
      }

      if (error.message === "PROFILE_ALREADY_EXISTS") {
        return NextResponse.json(
          { error: "Für diesen Kontakt existiert bereits ein Suchprofil." },
          { status: 409 }
        );
      }

      if (error.message === "NAME_REQUIRED") {
        return NextResponse.json(
          { error: "Bitte gib einen Namen oder Unternehmensnamen ein." },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { error: "Interessent konnte nicht angelegt werden." },
      { status: 500 }
    );
  }
}

