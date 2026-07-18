import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { Readable } from 'stream';

@Injectable()
export class CloudinaryService {
  constructor(private readonly config: ConfigService) {
    cloudinary.config({
      cloud_name: this.config.get<string>('CLOUDINARY_NAME'),
      api_key: this.config.get<string>('CLOUDINARY_API_KEY'),
      api_secret: this.config.get<string>('CLOUDINARY_API_SECRET'),
    });
  }

  /**
   * Upload a file buffer directly to Cloudinary (no local disk writes).
   *
   * @param buffer       Raw file bytes from multer memoryStorage
   * @param originalName Original file name — used to build the Cloudinary public_id
   * @param folder       Cloudinary folder path (e.g. 'tms/attachments', 'tms/avatars')
   */
  uploadFile(
    buffer: Buffer,
    originalName: string,
    folder: string,
  ): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const sanitizedName = originalName.replace(/\s+/g, '_');
      const publicId = `${Date.now()}-${sanitizedName}`;

      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'auto',
          public_id: publicId,
          use_filename: false,
        },
        (error, result) => {
          if (error) return reject(error);
          if (!result) return reject(new Error('Cloudinary returned no result'));
          resolve(result);
        },
      );

      Readable.from(buffer).pipe(uploadStream);
    });
  }

  /**
   * Permanently delete a file from Cloudinary using its public_id.
   */
  async deleteFile(publicId: string): Promise<void> {
    await cloudinary.uploader.destroy(publicId);
  }
}
