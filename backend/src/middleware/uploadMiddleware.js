import crypto from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_AVATAR_BYTES = MAX_IMAGE_BYTES;

// Record images strictly follow the course specification: JPEG or PNG.
export const ALLOWED_RECORD_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
]);

export const ALLOWED_AVATAR_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export const RECORD_UPLOAD_DIR = path.resolve(
  fileURLToPath(new URL('../../uploads/records', import.meta.url)),
);

export const AVATAR_UPLOAD_DIR = path.resolve(
  fileURLToPath(new URL('../../uploads/avatars', import.meta.url)),
);

const RECORD_FILENAME_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png)$/i;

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
 * Inspects file magic bytes to verify a genuine JPEG or PNG image for transaction records.
 */
export function detectRecordImageExtension(buffer) {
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

  return null;
}

/**
 * Inspects file magic bytes for profile avatars (JPEG, PNG, or WebP).
 */
export function detectAvatarExtension(buffer) {
  const baseExt = detectRecordImageExtension(buffer);
  if (baseExt) return baseExt;

  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return null;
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

function handleMulterError(error, res, next, fieldHint) {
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
        error: `Upload at most one image file using the "${fieldHint}" field.`,
      });
    }
    return res.status(400).json({ error: error.message });
  }

  return next(error);
}

// --- Transaction Record Image Upload ---

const recordUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_BYTES,
    files: 1,
  },
  fileFilter(req, file, callback) {
    if (!ALLOWED_RECORD_IMAGE_MIMES.has(file.mimetype)) {
      return callback(
        new UploadValidationError(
          'Unsupported file type. Only JPEG and PNG images are allowed.',
          400,
        ),
      );
    }
    return callback(null, true);
  },
});

const acceptRecordImageFields = recordUpload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'receipt', maxCount: 1 },
  { name: 'file', maxCount: 1 },
]);

function extractAndValidateRecordImage(req, res, { required }) {
  const uploadedFile =
    req.files?.image?.[0] ||
    req.files?.receipt?.[0] ||
    req.files?.file?.[0] ||
    null;

  if (!uploadedFile) {
    if (required) {
      res.status(400).json({ error: 'Please select a JPEG or PNG image to upload.' });
      return false;
    }
    req.recordImageFile = null;
    return true;
  }

  if (!uploadedFile.buffer || uploadedFile.buffer.length === 0) {
    res.status(400).json({ error: 'Uploaded image file cannot be empty.' });
    return false;
  }

  const extension = detectRecordImageExtension(uploadedFile.buffer);
  if (!extension) {
    res.status(400).json({
      error: 'Unsupported or invalid image file. Only valid JPEG and PNG images are allowed.',
    });
    return false;
  }

  req.recordImageFile = {
    buffer: uploadedFile.buffer,
    extension,
    size: uploadedFile.buffer.length,
  };
  return true;
}

/**
 * Parses multipart/form-data when creating or updating a transaction record.
 * Leaves standard application/json requests untouched so existing JSON clients keep working.
 */
export function parseOptionalRecordImage(req, res, next) {
  if (!req.is('multipart/form-data')) {
    req.recordImageFile = null;
    return next();
  }

  return acceptRecordImageFields(req, res, (error) => {
    if (error) {
      return handleMulterError(error, res, next, 'image');
    }
    if (!extractAndValidateRecordImage(req, res, { required: false })) {
      return undefined;
    }
    return next();
  });
}

/**
 * Requires a valid JPEG or PNG file on dedicated /:type/:id/image upload endpoints.
 */
export function parseRequiredRecordImage(req, res, next) {
  return acceptRecordImageFields(req, res, (error) => {
    if (error) {
      return handleMulterError(error, res, next, 'image');
    }
    if (!extractAndValidateRecordImage(req, res, { required: true })) {
      return undefined;
    }
    return next();
  });
}

export async function saveRecordImageBuffer(buffer, extension) {
  await mkdir(RECORD_UPLOAD_DIR, { recursive: true });
  const filename = `${crypto.randomUUID()}${extension}`;
  const filePath = path.join(RECORD_UPLOAD_DIR, filename);
  await writeFile(filePath, buffer);
  return filename;
}

export function isValidRecordImageFilename(filename) {
  return typeof filename === 'string' && RECORD_FILENAME_PATTERN.test(filename);
}

export async function removeRecordImageFile(filename) {
  if (!filename || !isValidRecordImageFilename(filename)) return;
  const filePath = path.join(RECORD_UPLOAD_DIR, filename);
  try {
    await unlink(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error('Failed to remove record image file:', error.code ?? error.message);
    }
  }
}

export function serveRecordImage(req, res) {
  const { filename } = req.params;

  if (!isValidRecordImageFilename(filename)) {
    return res.status(404).json({ error: 'Record image not found.' });
  }

  const filePath = path.join(RECORD_UPLOAD_DIR, filename);

  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'",
    'Cross-Origin-Resource-Policy': 'cross-origin',
    'Cache-Control': 'public, max-age=31536000, immutable',
  });

  return res.sendFile(filePath, (error) => {
    if (error && !res.headersSent) {
      res.status(404).json({ error: 'Record image not found.' });
    }
  });
}

// --- User Profile Avatar Upload ---

const avatarUpload = multer({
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

const acceptAvatarFields = avatarUpload.fields([
  { name: 'avatar', maxCount: 1 },
  { name: 'profileImage', maxCount: 1 },
  { name: 'image', maxCount: 1 },
]);

export function parseAvatarUpload(req, res, next) {
  return acceptAvatarFields(req, res, (error) => {
    if (error) {
      return handleMulterError(error, res, next, 'avatar');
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
