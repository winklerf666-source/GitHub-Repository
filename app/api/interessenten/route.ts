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
