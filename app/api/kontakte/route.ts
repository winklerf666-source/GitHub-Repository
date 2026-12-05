import { NextResponse } from "next/server";
import { ContactType, ContactKind } from "@prisma/client";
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

function formatContact(contact: {
  id: string;
  kind: ContactKind;
  type: ContactType;
  firstName: string | null;
  lastName: string | null;
  companyName: string | null;
  legalForm: string | null;
  salutation: string | null;
  title: string | null;
  dateOfBirth: Date | null;
  email: string | null;
  phone: string | null;
  street: string | null;
  postalCode: string | null;
  city: string | null;
  employeeName: string;
  notes: string | null;
}) {
  return {
    ...contact,
    firstName: contact.firstName ?? "",
    lastName: contact.lastName ?? "",
    companyName: contact.companyName ?? "",
    legalForm: contact.legalForm ?? "",
    salutation: contact.salutation ?? "",
    title: contact.title ?? "",
    email: contact.email ?? "",
    phone: contact.phone ?? "",
    street: contact.street ?? "",
    postalCode: contact.postalCode ?? "",
    city: contact.city ?? "",
    employee: contact.employeeName,
    notes: contact.notes ?? "",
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

    const kind: ContactKind =
      body.kind === "COMPANY" ? "COMPANY" : "PERSON";

    if (
      (kind === "PERSON" &&
        (!body.firstName?.trim() || !body.lastName?.trim())) ||
      (kind === "COMPANY" && !body.companyName?.trim()) ||
      !typeToDatabase[body.type]
    ) {
      return NextResponse.json(
        {
          error:
            kind === "COMPANY"
              ? "Firmenname und Kontaktart sind erforderlich."
              : "Vorname, Nachname und Kontaktart sind erforderlich.",
        },
        { status: 400 }
      );
    }

    const contact = await prisma.contact.create({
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
        email: body.email?.trim() || null,
        phone: body.phone?.trim() || null,
        street: body.street?.trim() || null,
        postalCode: body.postalCode?.trim() || null,
        city: body.city?.trim() || null,
        notes: body.notes?.trim() || null,
        employeeName: body.employee?.trim() || "Nicht zugewiesen",
      },
    });

    return NextResponse.json(formatContact(contact), {
      status: 201,
    });
  } catch (error) {
    console.error("Fehler beim Speichern des Kontakts:", error);
    return NextResponse.json(
      { error: "Kontakt konnte nicht gespeichert werden." },
      { status: 500 }
    );
  }
}
