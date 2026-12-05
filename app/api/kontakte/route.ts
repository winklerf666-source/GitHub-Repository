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

type ContactWithCompanyContacts = Prisma.ContactGetPayload<{
  include: {
    companyContacts: {
      include: {
        contactPerson: true;
      };
    };
  };
}>;

function formatContact(contact: ContactWithCompanyContacts) {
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
    companyContacts: contact.companyContacts.map((link) => ({
      id: link.id,
      position: link.position ?? "",
      contactPerson: {
        id: link.contactPerson.id,
        salutation: link.contactPerson.salutation ?? "",
        title: link.contactPerson.title ?? "",
        firstName: link.contactPerson.firstName ?? "",
        lastName: link.contactPerson.lastName ?? "",
      },
    })),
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
        companyContacts: {
          include: {
            contactPerson: true,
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
    if (body.action === "ADD_COMPANY_CONTACT") {
      const companyId = body.companyId?.trim();
      const contactPersonId = body.contactPersonId?.trim();
      const position = body.position?.trim() || null;

      if (!companyId || !contactPersonId) {
        return NextResponse.json(
          { error: "Unternehmen und Ansprechpartner sind erforderlich." },
          { status: 400 }
        );
      }

      const [company, contactPerson] = await Promise.all([
        prisma.contact.findUnique({ where: { id: companyId } }),
        prisma.contact.findUnique({ where: { id: contactPersonId } }),
      ]);

      if (!company || company.kind !== "COMPANY") {
        return NextResponse.json(
          { error: "Unternehmen wurde nicht gefunden." },
          { status: 400 }
        );
      }

      if (!contactPerson || contactPerson.kind !== "PERSON") {
        return NextResponse.json(
          { error: "Ansprechpartner wurde nicht gefunden." },
          { status: 400 }
        );
      }

      const existing = await prisma.companyContact.findFirst({
        where: { companyId, contactPersonId },
      });

      if (existing) {
        return NextResponse.json(
          { error: "Diese Person ist bereits zugeordnet." },
          { status: 409 }
        );
      }

      const link = await prisma.companyContact.create({
        data: { companyId, contactPersonId, position },
        include: { contactPerson: true },
      });

      return NextResponse.json(
        {
          id: link.id,
          position: link.position ?? "",
          contactPerson: {
            id: link.contactPerson.id,
            salutation: link.contactPerson.salutation ?? "",
            title: link.contactPerson.title ?? "",
            firstName: link.contactPerson.firstName ?? "",
            lastName: link.contactPerson.lastName ?? "",
          },
        },
        { status: 201 }
      );
    }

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
      include: {
        companyContacts: {
          include: {
            contactPerson: true,
          },
        },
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
