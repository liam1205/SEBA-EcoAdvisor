const multer = require('multer');
const path = require('path');

// Storage configuration for Multer
const storage = multer.diskStorage({
    /**
     * Determines the destination directory for uploaded files.
     * @param {object} req - The Express request object.
     * @param {object} file - The file object being uploaded.
     * @param {function} cb - The callback function to set the destination.
     */
    destination: (req, file, cb) => {
        // Set 'uploads/' as the directory where files will be stored locally.
        // The first argument to cb is an error (null if no error).
        cb(null, 'uploads/');
    },
    /**
     * Determines the filename for the uploaded file.
     * @param {object} req - The Express request object.
     * @param {object} file - The file object being uploaded.
     * @param {function} cb - The callback function to set the filename.
     */
    filename: (req, file, cb) => {
        // Generate a unique filename by combining the current timestamp
        // with the original name of the uploaded file.
        const uniqueName = Date.now() + '-' + file.originalname;
        // Set the generated unique name as the filename.
        cb(null, uniqueName);
    },
});

// File filter to allow only specific MIME types
const fileFilter = (req, file, cb) => {
    // Define an array of allowed MIME types (e.g., PDF).
    const allowedTypes = ['application/pdf'];
    // Check if the uploaded file's MIME type is included in the allowed types.
    // Call the callback:
    // - With null for error and true if the type is allowed (accept the file).
    // - With null for error and false if the type is not allowed (reject the file).
    cb(null, allowedTypes.includes(file.mimetype));
};

module.exports = multer({ storage, fileFilter });
