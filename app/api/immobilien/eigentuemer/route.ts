import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { getCurrentUser } from "../../../../lib/auth";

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

    const kind = body.kind === "COMPANY" ? "COMPANY" : "PERSON";

    const firstName =
      kind === "PERSON" ? String(body.firstName || "").trim() : "";
    const lastName =
      kind === "PERSON" ? String(body.lastName || "").trim() : "";
    const companyName =
      kind === "COMPANY" ? String(body.companyName || "").trim() : "";

    if (
      (kind === "PERSON" && !lastName) ||
      (kind === "COMPANY" && !companyName)
    ) {
      return NextResponse.json(
        { error: "Bitte gib den Namen des Eigentümers ein." },
        { status: 400 }
      );
    }

    const phone = String(body.phone || "").trim();
    const email = String(body.email || "").trim();
    const street = String(body.street || "").trim();
    const postalCode = String(body.postalCode || "").trim();
    const city = String(body.city || "").trim();

    const candidates = await prisma.contact.findMany({
        where: {
            kind,
            ...(kind === "PERSON"
            ? {
                lastName: {
                    equals: lastName,
                    mode: "insensitive",
                },
                ...(firstName
                    ? {
                        firstName: {
                        equals: firstName,
                        mode: "insensitive",
                        },
                    }
                    : {}),
                }
            : {
                companyName: {
                    equals: companyName,
                    mode: "insensitive",
                },
                }),
            OR: [
            ...(phone ? [{ phone: { equals: phone } }] : []),
            ...(email ? [{ email: { equals: email, mode: "insensitive" as const } }] : []),
            ...(street ? [{ street: { equals: street, mode: "insensitive" as const } }] : []),
            ...(postalCode ? [{ postalCode: { equals: postalCode } }] : []),
            ...(city ? [{ city: { equals: city, mode: "insensitive" as const } }] : []),
            ],
        },
        select: {
            id: true,
            kind: true,
            salutation: true,
            firstName: true,
            lastName: true,
            companyName: true,
            phone: true,
            email: true,
            street: true,
            postalCode: true,
            city: true,
        },
        take: 20,
        });
    
    const matches = candidates;

    return NextResponse.json({
      matches,
      requiresConfirmation: matches.length > 0,
    });
  } catch (error) {
    console.error("Fehler bei der Eigentümerprüfung:", error);

    return NextResponse.json(
      { error: "Eigentümer konnten nicht geprüft werden." },
      { status: 500 }
    );
  }
}
