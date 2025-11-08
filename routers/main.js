import express from 'express';
import bcrypt from 'bcryptjs';
import passport from 'passport';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const router = express.Router();
const prisma = new PrismaClient();

function verifyToken(req, res, next) {
  const token =
    (req.body && req.body.token) ||
    req.query.token ||
    (req.headers.authorization && req.headers.authorization.split(' ')[1]);

  if (!token) return res.status(401).send('No token provided');

  try {
    const decoded = jwt.verify(token, 'HaoRYou');
    req.user = { id: decoded.id };
    next();
  } catch (err) {
    return res.status(401).send('Invalid token');
  }
}

// --- Homepage ---
router.get('/', async (req, res, next) => {
  try {
    const files = await prisma.publicstorage.findMany();
    res.render('homepage', { files });
  } catch (err) {
    next(err);
  }
});

// --- Sign Up ---
router.get('/sign-up', (req, res) => res.render('sign-up-form'));

router.post('/sign-up', async (req, res, next) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    await prisma.users.create({
      data: {
        username: req.body.username,
        password: hashedPassword,
      },
    });
    res.redirect('/');
  } catch (err) {
    console.error(err);
    next(err);
  }
});

// --- Log In ---
router.get('/log-in', (req, res) => res.render('log-in'));

router.post('/log-in', (req, res, next) => {
  passport.authenticate('local', { session: false }, (err, user, info) => {
    if (err) return next(err);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    // ✅ Sign JWT with only user ID
    const token = jwt.sign({ id: user.id }, 'HaoRYou', { expiresIn: '1h' });

    // Redirect with token in query string
    res.redirect(`/mainpage?token=${token}`);
  })(req, res, next);
});

// --- Main Page ---
router.get('/mainpage', verifyToken, async (req, res, next) => {
  try {
    const userdata = await prisma.users.findUnique({
      where: { id: req.user.id },
      include: { storage: true }, // get blogs
    });

    // Pass token along with user and files
    res.render('main', {
      user: userdata.username,
      files: userdata.storage,
      token: req.query.token, // <-- token here
    });
  } catch (err) {
    next(err);
  }
});

// --- Add Blog ---
router.get('/add-blog', verifyToken, (req, res) => {
  const token = req.query.token; // ✅ get token from query string
  res.render('add-blog', { token });
});

router.post('/add-blog', verifyToken, async (req, res, next) => {
  const { title, data, anonymous, isprivate, token } = req.body; // read token from hidden input

  try {
    await prisma.users.update({
      where: { id: req.user.id },
      data: {
        storage: {
          create: {
            title,
            data,
            anonymous: anonymous === 'on',
            private: isprivate === 'on',
          },
        },
      },
    });

    // Redirect and keep token in query string
    res.redirect(`/mainpage?token=${token}`);
  } catch (err) {
    next(err);
  }
});

// --- Add Commit ---
router.get('/add-commit/:blogId', verifyToken, (req, res) => {
  res.render('addCommit', {
    blogId: req.params.blogId,
    token: req.query.token,
  });
});

router.post('/add-commit/:blogId', verifyToken, async (req, res) => {
  const { data } = req.body;
  const blogId = Number(req.params.blogId);

  try {
    await prisma.commits.create({
      data: {
        data,
        authorId: req.user.id,
        blog: { connect: { id: blogId } },
      },
    });

    res.redirect(`/mainpage?token=${req.query.token}`);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// --- Delete file ---
router.get('/delete/:id', verifyToken, async (req, res) => {
  const id = parseInt(req.params.id);

  try {
    await prisma.file_Storage.delete({ where: { id } });
    res.redirect(`/mainpage?token=${req.query.token}`);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// --- Log Out ---
router.get('/log-out', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect('/');
  });
});

export default router;
