import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { reports } from '@/lib/schema';
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const category = formData.get('category') as string;
    const description = formData.get('description') as string;
    const phoneNumber = formData.get('phoneNumber') as string;
    const latitude = formData.get('latitude') as string;
    const longitude = formData.get('longitude') as string;
    const locationLabel = formData.get('locationLabel') as string;
    const mediaFile = formData.get('media') as File | null;

    // Validation
    if (!category || !phoneNumber) {
      return NextResponse.json(
        { error: 'Category and phone number are required' },
        { status: 400 }
      );
    }

    let media: string | undefined;
    let mediaType: string | undefined;

    // Upload media if provided
    if (mediaFile) {
      const buffer = await mediaFile.arrayBuffer();
      const isVideo = mediaFile.type.startsWith('video');
      
      try {
        const result = await new Promise((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            {
              resource_type: isVideo ? 'video' : 'auto',
              folder: 'civicwatch/reports',
              public_id: `report-${Date.now()}`,
            },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            }
          );

          uploadStream.end(Buffer.from(buffer));
        });

        media = (result as any).secure_url;
        mediaType = isVideo ? 'video' : 'image';
      } catch (uploadError) {
        console.error('[v0] Cloudinary upload error:', uploadError);
        return NextResponse.json(
          { error: 'Failed to upload media' },
          { status: 400 }
        );
      }
    }

    // Insert report into database
    const result = await db.insert(reports).values({
      category,
      description: description || undefined,
      media,
      mediaType,
      latitude: latitude ? parseFloat(latitude) : undefined,
      longitude: longitude ? parseFloat(longitude) : undefined,
      locationLabel: locationLabel || undefined,
      phoneNumber,
      status: 'New',
    }).returning();

    return NextResponse.json(
      { 
        success: true, 
        reportId: result[0].id,
        message: 'Report submitted successfully'
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[v0] Report submission error:', error);
    return NextResponse.json(
      { error: 'Failed to submit report' },
      { status: 500 }
    );
  }
}
