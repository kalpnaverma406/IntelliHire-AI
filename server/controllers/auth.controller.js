import User from "../models/user.model.js"
import genToken from "../config/token.js"
import { firebaseAuth } from "../config/firebaseAdmin.js"
import { cookieOptions, clearCookieOptions } from "../config/cookie.js"

export const googleAuth = async (req, res) => {
    try {
        const { idToken } = req.body;
        if (!idToken) {
            return res.status(400).json({ message: "Missing Google ID token" });
        }

        // Verify the token with Firebase so nobody can sign in as someone else.
        let decoded;
        try {
            decoded = await firebaseAuth.verifyIdToken(idToken);
        } catch (err) {
            console.log("Firebase token verification failed:", err.message);
            return res.status(401).json({ message: "Invalid or expired Google sign-in. Please try again." });
        }

        const email = decoded.email;
        const name = decoded.name || req.body.name || (email ? email.split("@")[0] : "User");
        if (!email) {
            return res.status(400).json({ message: "Your Google account has no email address." });
        }

        let user = await User.findOne({ email });
        if (!user) {
            user = await User.create({ name, email });
        }

        const token = await genToken(user._id)
        res.cookie("token", token, cookieOptions)
        return res.status(200).json(user)
    } catch (error) {
        return res.status(500).json({ message: `Google auth error: ${error.message}` })
    }
}

export const logOut = async (req, res) => {
    try {
        res.clearCookie("token", clearCookieOptions)
        return res.status(200).json({ message: "LogOut Successfully" })
    } catch (error) {
        return res.status(500).json({ message: `LogOut error: ${error.message}` })
    }
}
