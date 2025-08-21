// module.exports = (req, res, next) => {
//   const { path } = req;

//   if (path.includes('/register')) {
//     const { orgName, orgAddress, contactPersonName, email, phoneNo } = req.body;

//     if (!orgName || !orgAddress || !contactPersonName || !email || !phoneNo) {
//       return res.status(400).json({ message: 'All registration fields must be filled: orgName, orgAddress, contactPersonName, email, phoneNo' });
//     }

//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (!emailRegex.test(email)) {
//       return res.status(400).json({ message: 'Invalid email format' });
//     }

//     return next();
//   }

//   if (path.includes('/login')) {
//     const { email, password } = req.body;

//     if (!email || !password) {
//       return res.status(400).json({ message: 'email and password are required for login' });
//     }

//     return next();
//   }

//   if (path.includes('/verify')) {
//     return next();
//   }

//   return res.status(400).json({ message: 'Invalid route for validation' });
// };

module.exports = (req, res, next) => {
  const { path } = req;

  if (path.includes('/register')) {
    const { orgName, orgAddress, contactPersonName, email, phoneNo } = req.body;

    if (!orgName || !orgAddress || !contactPersonName || !email || !phoneNo) {
      return res.status(400).json({ message: 'All registration fields must be filled: orgName, orgAddress, contactPersonName, email, phoneNo' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    return next();
  }

  if (path.includes('/login')) {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'email and password are required for login' });
    }

    return next();
  }

  if (path.includes('/verify')) {
    return next();
  }

  return res.status(400).json({ message: 'Invalid route for validation' });
};