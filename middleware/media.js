const e = require("connect-flash");
const multer = require('multer');

const storageHEIC = multer.diskStorage({
	destination: (req, file, cb) => {
		if (file.fieldname === "heic-photo") { // if uploading resume
			cb(null, 'images/tmp');
		} else { // else uploading image
			cb(null, 'assets/artifacts');
		}
	},
	filename: (req, file, cb) => {
		cb(null, Date.now() + '-' + file.originalname.substring(file.originalname.lastIndexOf('.'), file.originalname.length));
	}
});
const storageWALLPAPERS = multer.diskStorage({
	destination: (req, file, cb) => {
		if (file.fieldname === 'wallpapers') {
			cb(null, 'images/wallpapers');
		} else {
			cb(null, 'images/tmp');
		}
	},
	filename: (req, file, cb) => {
		cb(null, 'wallpaper-' + Date.now() + file.originalname.substring(file.originalname.lastIndexOf('.'), file.originalname.length));
	}
});
const storageTRAVEL = multer.diskStorage({
	destination: (req, file, cb) => {
		if (file.fieldname === 'travel') {
			cb(null, 'assets/travel-photos');
		} else {
			cb(null, 'images/tmp');
		}
	},
	filename: (req, file, cb) => {
		cb(null, 'photo-' + 'aa-' + 'bb-' + Date.now() + file.originalname.substring(file.originalname.lastIndexOf('.'), file.originalname.length));
	}
}
);
const storageREFDOCS = multer.diskStorage({
	destination: (req, file, cb) => {
		if (file.fieldname === "refdoc") { // if uploading resume
			cb(null, 'assets/reference-docs');
		} else { // else uploading image
			cb(null, 'images/tmp');
		}
	},
	filename: (req, file, cb) => {
		cb(null, 'refdoc-' + file.originalname);
	}
}
);
const storageEXPEDITIONARY = multer.diskStorage({
	destination: (req, file, cb) => {
		if (file.fieldname === 'expeditionary') {
			cb(null, 'assets/expeditionary');
		} else {
			cb(null, 'images/tmp');
		}
	},
	filename: (req, file, cb) => {
		cb(null, file.fieldname + '-' + 'aa' + '-e000-' + file.originalname);
	}
}
);

const memStorage = multer({ dest: 'assets/blog-photos' });

const destinationHEIC = multer({ storage: storageHEIC });
const destinationWALLPAPERS = multer({ storage: storageWALLPAPERS });
const destinationTRAVEL = multer({ storage: storageTRAVEL });
const destinationREFDOCS = multer({ storage: storageREFDOCS });
const destinationEXPEDITIONARY = multer({ storage: storageEXPEDITIONARY });
// const uploadMiddleware = upload.fields([{ name: 'photos', maxCount: 1 }, { name: 'heic-photo', maxCount: 1 }, { name: 'expeditionary', maxCount: 1 },
// { name: 'note-photo', maxCount: 1 }, { name: 'blog-photo', maxCount: 1 }, { name: 'refdoc', maxCount: 1 }, { name: 'wallpaper', maxCount: 1 },
// { name: 'travel', maxCount: 1 }
// ]);

module.exports = {
	destinationHEIC,
	destinationWALLPAPERS,
	destinationTRAVEL,
	destinationREFDOCS,
	destinationEXPEDITIONARY,
	memStorage,
};