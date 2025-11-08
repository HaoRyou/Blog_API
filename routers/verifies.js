import jwt from 'jsonwebtoken';

function verifyToken(req, res, next) {
  const bearHeader = req.header['authorization'];
  if (typeof bearHeader !== 'undefined') {
    const bearer = bearHeader.split(' ');
    const bearToken = bearer[1];
    req.token = bearToken;
    next();
  } else {
    res.sendStatus(403);
  }
}

export default verifyToken;
