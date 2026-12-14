import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { getCurrentUser } from "../../../../lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Keine Berechtigung." },
        { status: 403 }
      );
    }

    const [
      users,
      employees,
      contacts,
      companyContacts,
      properties,
      propertyOwners,
      propertyInterests,
      propertyImages,
      documents,
      searchProfiles,
      searchLocations,
      searchCriteria,
      searchPersons,
      prospectActivities,
      propertyInterestActivities,
    ] = await Promise.all([
      prisma.user.findMany(),
      prisma.employee.findMany(),
      prisma.contact.findMany(),
      prisma.companyContact.findMany(),
      prisma.property.findMany(),
      prisma.propertyOwner.findMany(),
      prisma.propertyInterest.findMany(),
      prisma.propertyImage.findMany(),
      prisma.document.findMany(),
      prisma.searchProfile.findMany(),
      prisma.searchLocation.findMany(),
      prisma.searchCriteria.findMany(),
      prisma.searchPerson.findMany(),
      prisma.prospectActivity.findMany(),
      prisma.propertyInterestActivity.findMany(),
    ]);

    // Passwort-Hashes werden ausdrücklich nicht exportiert.
    const safeUsers = users.map(({ passwordHash, ...safeUser }) => safeUser);

    const backup = {
      exportType: "ImmoFinaPro-Datenexport",
      exportedAt: new Date().toISOString(),
      data: {
        users: safeUsers,
        employees,
        contacts,
        companyContacts,
        properties,
        propertyOwners,
        propertyInterests,
        propertyImages,
        documents,
        searchProfiles,
        searchLocations,
        searchCriteria,
        searchPersons,
        prospectActivities,
        propertyInterestActivities,
      },
    };

    const filename = `immofinapro-export-${new Date()
      .toISOString()
      .replace(/[:.]/g, "-")}.json`;

    return new Response(JSON.stringify(backup, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Fehler beim Datenexport:", error);

    return NextResponse.json(
      { error: "Datenexport konnte nicht erstellt werden." },
      { status: 500 }
    );
  }
}
