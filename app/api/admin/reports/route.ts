import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { reports } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const allReports = await db.select().from(reports).orderBy(reports.createdAt);
    return NextResponse.json(allReports);
  } catch (error) {
    console.error('[v0] Failed to fetch reports:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reports' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { id, status, adminNote } = await request.json();

    const result = await db
      .update(reports)
      .set({
        status,
        adminNote,
        updatedAt: new Date(),
      })
      .where(eq(reports.id, id))
      .returning();

    return NextResponse.json({ success: true, report: result[0] });
  } catch (error) {
    console.error('[v0] Failed to update report:', error);
    return NextResponse.json(
      { error: 'Failed to update report' },
      { status: 500 }
    );
  }
}
