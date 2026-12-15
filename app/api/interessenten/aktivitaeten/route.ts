import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { getCurrentUser } from "../../../../lib/auth";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Bitte zuerst anmelden." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const contactId = searchParams.get("contactId");

    if (!contactId) {
      return NextResponse.json(
        { error: "Kontakt-ID fehlt." },
        { status: 400 }
      );
    }

    const activities = await prisma.prospectActivity.findMany({
      where: { contactId },
      include: {
        employee: true,
      },
      orderBy: {
        activityDate: "desc",
      },
    });

    return NextResponse.json(activities);
  } catch (error) {
    console.error("GET Interessenten-Aktivitäten:", error);

    return NextResponse.json(
      { error: "Aktivitäten konnten nicht geladen werden." },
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

    if (!body.contactId || !body.activityType?.trim()) {
      return NextResponse.json(
        { error: "Kontakt und Aktivitätstyp sind erforderlich." },
        { status: 400 }
      );
    }

    const activity = await prisma.prospectActivity.create({
      data: {
        contactId: body.contactId,
        employeeId: body.employeeId || null,
        activityType: body.activityType.trim(),
        direction: body.direction || null,
        subject: body.subject?.trim() || null,
        notes: body.notes?.trim() || null,
        activityDate: body.activityDate
          ? new Date(body.activityDate)
          : new Date(),
        followUpDate: body.followUpDate
          ? new Date(body.followUpDate)
          : null,
      },
      include: {
        employee: true,
      },
    });

    return NextResponse.json(activity, { status: 201 });
  } catch (error) {
    console.error("POST Interessenten-Aktivitäten:", error);

    return NextResponse.json(
      { error: "Aktivität konnte nicht gespeichert werden." },
      { status: 500 }
    );
  }
}