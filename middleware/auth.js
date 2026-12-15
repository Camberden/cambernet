const { verifyToken } = require('../services/tokenService');

exports.cookieJwtAuth = (req, res, next) => {
	try {
		const token = req.cookies.jwt_token || req.signedCookies?.jwt_token;
		if (token) {
			const user = verifyToken(token);
			if (user) {
				console.log("Accessed @ cookieJwtAuth!");
				req.user = user.payload;
				console.log("User ID: " + user.payload.id);
			}
		} else {
			console.log("Not Accessed @ Middleware.");
			console.log("No Token Found in Cookies!");
		}
	} catch (err) {
		console.log("No Token or Invalid Token: " + err.message);
	};
	next();
};
