import crypto from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

export const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_AVATAR_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export const AVATAR_UPLOAD_DIR = path.resolve(
  fileURLToPath(new URL('../../uploads/avatars', import.meta.url)),
);

const AVATAR_FILENAME_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i;

class UploadValidationError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = 'UploadValidationError';
    this.status = status;
  }
}

/**
 * Inspects file magic bytes to verify the buffer is genuinely a JPEG, PNG, or WebP image.
 * Returns the canonical file extension ('.jpg', '.png', '.webp') or null if invalid.
 */
export function detectAvatarExtension(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return '.jpg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return '.png';
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return '.webp';
  }

  return null;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_AVATAR_BYTES,
    files: 1,
  },
  fileFilter(req, file, callback) {
    if (!ALLOWED_AVATAR_MIMES.has(file.mimetype)) {
      return callback(
        new UploadValidationError(
          'Unsupported file type. Only JPEG, PNG, and WebP images are allowed.',
          400,
        ),
      );
    }
    return callback(null, true);
  },
});

const acceptAvatarFields = upload.fields([
  { name: 'avatar', maxCount: 1 },
  { name: 'profileImage', maxCount: 1 },
  { name: 'image', maxCount: 1 },
]);

export function parseAvatarUpload(req, res, next) {
  acceptAvatarFields(req, res, (error) => {
    if (error) {
      if (error instanceof UploadValidationError) {
        return res.status(error.status).json({ error: error.message });
      }

      if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({
            error: 'Image is too large. Maximum allowed size is 2 MB.',
          });
        }
        if (error.code === 'LIMIT_FILE_COUNT' || error.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({
            error: 'Upload a single image file using the "avatar" field.',
          });
        }
        return res.status(400).json({ error: error.message });
      }

      return next(error);
    }

    const uploadedFile =
      req.files?.avatar?.[0] ||
      req.files?.profileImage?.[0] ||
      req.files?.image?.[0] ||
      null;

    if (!uploadedFile) {
      return res.status(400).json({
        error: 'Please select an image file to upload.',
      });
    }

    if (!uploadedFile.buffer || uploadedFile.buffer.length === 0) {
      return res.status(400).json({
        error: 'Uploaded image file cannot be empty.',
      });
    }

    const extension = detectAvatarExtension(uploadedFile.buffer);
    if (!extension) {
      return res.status(400).json({
        error: 'Unsupported or invalid image file. Only valid JPEG, PNG, and WebP images are allowed.',
      });
    }

    req.avatarFile = {
      buffer: uploadedFile.buffer,
      extension,
      size: uploadedFile.buffer.length,
    };

    return next();
  });
}

export async function saveAvatarBuffer(buffer, extension) {
  await mkdir(AVATAR_UPLOAD_DIR, { recursive: true });
  const filename = `${crypto.randomUUID()}${extension}`;
  const filePath = path.join(AVATAR_UPLOAD_DIR, filename);
  await writeFile(filePath, buffer);
  return filename;
}

export async function removeAvatarFile(filename) {
  if (!filename || !isValidAvatarFilename(filename)) return;
  const filePath = path.join(AVATAR_UPLOAD_DIR, filename);
  try {
    await unlink(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error('Failed to remove previous avatar file:', error.code ?? error.message);
    }
  }
}

export function isValidAvatarFilename(filename) {
  return typeof filename === 'string' && AVATAR_FILENAME_PATTERN.test(filename);
}
