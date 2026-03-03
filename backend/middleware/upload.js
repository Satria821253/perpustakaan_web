const multer = require('multer');
const path = require('path');

const createStorage = (destination) => multer.diskStorage({
  destination: (req, file, cb) => cb(null, destination),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const imageFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error("Hanya file JPG, JPEG, dan PNG yang diperbolehkan"));
  }
};

const pdfFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Hanya file PDF yang diperbolehkan'));
  }
};

const profileUpload = multer({
  storage: createStorage('uploads/profiles/'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: imageFilter
});

const coverUpload = multer({
  storage: createStorage('uploads/covers/'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: imageFilter
});

const previewUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/previews/'),
    filename: (req, file, cb) => {
      const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}.pdf`;
      cb(null, uniqueName);
    }
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: pdfFilter
});

module.exports = { profileUpload, coverUpload, previewUpload };