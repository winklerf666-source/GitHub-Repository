import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { getCurrentUser } from "../../../../lib/auth";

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

    const allowedPropertyTypes = [
      "APARTMENT",
      "HOUSE",
      "MIXED_USE",
      "COMMERCIAL",
      "AGRICULTURAL",
      "LAND",
      "OTHER",
    ];

    const propertyTypes = Array.isArray(body.propertyTypes)
      ? body.propertyTypes.filter((type: string) =>
          allowedPropertyTypes.includes(type)
        )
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
          propertyTypes,
          financingChecked: body.financingChecked || "PENDING",
          financingInquiryWanted: body.financingInquiryWanted === "YES",
          locations: {
            create: Array.isArray(body.searchCities)
                ? body.searchCities
                    .filter((city: string) => city.trim())
                    .map((city: string) => ({
                    city: city.trim(),
                    radiusKm: body.searchRadius
                        ? parseInt(body.searchRadius, 10)
                        : null,
                    }))
                : [],
                    },
          criteria: {
            create: propertyTypes.map((propertyType: string) => {
              const item = body.searchCriteria?.[propertyType] || {};

              return {
                propertyType,
                minPrice: item.minPrice || null,
                maxPrice: item.maxPrice || null,
                minLivingArea: item.minLivingArea || null,
                maxLivingArea: item.maxLivingArea || null,
                minRooms: item.minRooms || null,
                maxRooms: item.maxRooms || null,
                locationType: item.locationType || null,
                kindergarten: item.kindergarten || "ANY",
                daycare: item.daycare || "ANY",
                primarySchool: item.primarySchool || "ANY",
                secondarySchools: item.secondarySchools || "ANY",
                garage: item.garage || "ANY",
                parkingSpace: item.parkingSpace || "ANY",
                balcony: item.balcony || "ANY",
                terrace: item.terrace || "ANY",
                barrierFree: item.barrierFree || "ANY",
                publicTransport: item.publicTransport || "ANY",
                convenientTraffic: item.convenientTraffic || "ANY",
                garden: item.garden || "ANY",
                playground: item.playground || "ANY",
                leisureActivities: item.leisureActivities || "ANY",
                doctors: item.doctors || "ANY",
                pharmacies: item.pharmacies || "ANY",
                dailyNeeds: item.dailyNeeds || "ANY",
              };
            }),
          },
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

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Nicht autorisiert." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Interessenten-ID fehlt." },
        { status: 400 }
      );
    }

    await prisma.searchProfile.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/interessenten:", error);

    return NextResponse.json(
      { error: "Interessent konnte nicht gelöscht werden." },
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
        { error: "Interessenten-ID fehlt." },
        { status: 400 }
      );
    }

    const profile = await prisma.$transaction(async (tx) => {
      const existing = await tx.searchProfile.findUnique({
        where: { id: body.id },
        include: { contact: true },
      });

      if (!existing) {
        throw new Error("PROFILE_NOT_FOUND");
      }

      const kind = body.kind === "COMPANY" ? "COMPANY" : "PERSON";

      if (
        (kind === "PERSON" && !body.lastName?.trim()) ||
        (kind === "COMPANY" && !body.companyName?.trim())
      ) {
        throw new Error("NAME_REQUIRED");
      }

      await tx.contact.update({
        where: { id: existing.contactId },
        data: {
          kind,
          firstName: kind === "PERSON" ? body.firstName?.trim() || null : null,
          lastName: kind === "PERSON" ? body.lastName?.trim() || null : null,
          companyName: kind === "COMPANY" ? body.companyName.trim() : null,
          salutation: body.salutation?.trim() || null,
          title: body.title?.trim() || null,
          dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
          legalForm: body.legalForm?.trim() || null,
          email: body.email?.trim() || null,
          phone: body.phone?.trim() || null,
          street: body.street?.trim() || null,
          postalCode: body.postalCode?.trim() || null,
          city: body.city?.trim() || null,
          notes: body.notes?.trim() || null,
        },
      });

      const allowedRoles = ["BUYER", "CAPITAL_INVESTOR", "INVESTOR"];
      const roles = Array.isArray(body.roles)
        ? body.roles.filter((role: string) => allowedRoles.includes(role))
        : [];

      const allowedPropertyTypes = [
        "APARTMENT",
        "HOUSE",
        "MIXED_USE",
        "COMMERCIAL",
        "AGRICULTURAL",
        "LAND",
        "OTHER",
      ];

      const propertyTypes = Array.isArray(body.propertyTypes)
        ? body.propertyTypes.filter((type: string) =>
            allowedPropertyTypes.includes(type)
          )
        : [];

      await tx.searchLocation.deleteMany({
        where: { searchProfileId: body.id },
      });

      await tx.searchLocation.createMany({
        data: (Array.isArray(body.searchCities) ? body.searchCities : [])
          .filter((city: string) => city.trim())
          .map((city: string) => ({
            searchProfileId: body.id,
            city: city.trim(),
            radiusKm: body.searchRadius
              ? parseInt(body.searchRadius, 10)
              : null,
          })),
      });

      await tx.searchCriteria.deleteMany({
        where: { searchProfileId: body.id },
      });

      await tx.searchCriteria.createMany({
        data: propertyTypes.map((propertyType: string) => {
          const item = body.searchCriteria?.[propertyType] || {};

          return {
            searchProfileId: body.id,
            propertyType,
            minPrice: item.minPrice || null,
            maxPrice: item.maxPrice || null,
            minLivingArea: item.minLivingArea || null,
            maxLivingArea: item.maxLivingArea || null,
            minRooms: item.minRooms || null,
            maxRooms: item.maxRooms || null,
            locationType: item.locationType || null,
            kindergarten: item.kindergarten || "ANY",
            daycare: item.daycare || "ANY",
            primarySchool: item.primarySchool || "ANY",
            secondarySchools: item.secondarySchools || "ANY",
            garage: item.garage || "ANY",
            parkingSpace: item.parkingSpace || "ANY",
            balcony: item.balcony || "ANY",
            terrace: item.terrace || "ANY",
            barrierFree: item.barrierFree || "ANY",
            publicTransport: item.publicTransport || "ANY",
            convenientTraffic: item.convenientTraffic || "ANY",
            garden: item.garden || "ANY",
            playground: item.playground || "ANY",
            leisureActivities: item.leisureActivities || "ANY",
            doctors: item.doctors || "ANY",
            pharmacies: item.pharmacies || "ANY",
            dailyNeeds: item.dailyNeeds || "ANY",
          };
        }),
      });

      return tx.searchProfile.update({
        where: { id: body.id },
        data: {
          roles,
          propertyTypes,
          financingChecked: body.financingChecked || "PENDING",
          financingInquiryWanted: body.financingInquiryWanted === "YES",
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

    return NextResponse.json(profile);
  } catch (error) {
    console.error("PATCH /api/interessenten:", error);

    if (error instanceof Error && error.message === "PROFILE_NOT_FOUND") {
      return NextResponse.json(
        { error: "Interessent wurde nicht gefunden." },
        { status: 404 }
      );
    }

    if (error instanceof Error && error.message === "NAME_REQUIRED") {
      return NextResponse.json(
        { error: "Bitte gib einen Namen oder Unternehmensnamen ein." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Interessent konnte nicht aktualisiert werden." },
      { status: 500 }
    );
  }
}

