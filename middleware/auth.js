const { verifyToken } = require('../services/tokenService');

exports.cookieJwtAuth = (req, res, next) => {
	try {
		const token = req.cookies.jwt_token || req.signedCookies?.jwt_token;
		if (token) {
			const user = verifyToken(token);
			if (user) {
				console.log("Accessed @ cookieJwtAuth!");
				req.user = user;
				console.log("User ID: " + user.payload.id);
			}
		} else {
			console.log("Not Accessed.");
			console.log("No token found in cookies.");
			// res.sendStatus(401).json({ error: 'Unauthorized: No token provided' });
		}
	} catch (err) {
		console.log("No token or token invalid: " + err.message);
	};
	next();
};
