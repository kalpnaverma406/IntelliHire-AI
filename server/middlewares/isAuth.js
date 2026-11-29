import jwt from "jsonwebtoken"

const isAuth = async (req, res, next) => {
    try {
        const token = req.cookies?.token
        if (!token) {
            return res.status(401).json({ message: "Not logged in" })
        }
        let payload
        try {
            payload = jwt.verify(token, process.env.JWT_SECRET)
        } catch {
            return res.status(401).json({ message: "Session expired. Please sign in again." })
        }
        req.userId = payload.userId
        next()
    } catch (error) {
        return res.status(500).json({ message: `isAuth error: ${error.message}` })
    }
}
export default isAuth
