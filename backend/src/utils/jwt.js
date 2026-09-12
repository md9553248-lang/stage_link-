const jwt = require("jsonwebtoken");
const env = require("../config/env");

function signToken({ userId, role }) {
  return jwt.sign({ userId, role }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
}

function verifyToken(token) {
  return jwt.verify(token, env.jwt.secret);
}

module.exports = { signToken, verifyToken };
