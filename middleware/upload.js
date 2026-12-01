const multer = require('multer');
const path = require('path');
<<<<<<< HEAD

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
=======
const fs = require('fs');

const uploadDirectory = path.join(__dirname, '..', 'backend', 'uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
>>>>>>> 3d42156868fe9becd21f4348e4f5515f4d6b8990
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    // Check extension
    const allowedExtensions = /jpeg|jpg|png|gif|webp/;
    const isExtensionValid = allowedExtensions.test(path.extname(file.originalname).toLowerCase());

    // Check MIME type (allow standard image MIMEs or generic octet-stream if extension matches)
    const isMimeValid = file.mimetype.startsWith('image/') || file.mimetype === 'application/octet-stream';

    if (isExtensionValid && isMimeValid) {
        cb(null, true);
    } else {
        const error = new Error('Only image files (.png, .jpg, .jpeg, .webp) are allowed!');
        error.status = 400;
        cb(error, false);
    }
};

const upload = multer({ storage, fileFilter });

module.exports = upload;