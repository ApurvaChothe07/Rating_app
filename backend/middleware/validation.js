// Form Validation Helpers (User-friendly and specification compliant):
// Accepts standard names (min 2, max 60 chars) and standard passwords.

export const validateName = (name) => {
  if (!name || typeof name !== 'string') return 'Name is required.';
  const trimmed = name.trim();
  if (trimmed.length < 2) return 'Name must be at least 2 characters long.';
  if (trimmed.length > 60) return 'Name cannot exceed 60 characters.';
  return null;
};

export const validateAddress = (address) => {
  if (!address || typeof address !== 'string') return 'Address is required.';
  const trimmed = address.trim();
  if (trimmed.length > 400) return 'Address cannot exceed 400 characters.';
  return null;
};

export const validateEmail = (email) => {
  if (!email || typeof email !== 'string') return 'Email is required.';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) return 'Invalid email address format.';
  return null;
};

export const validatePassword = (password) => {
  if (!password || typeof password !== 'string') return 'Password is required.';
  if (password.length < 6 || password.length > 30) {
    return 'Password must be between 6 and 30 characters.';
  }
  return null;
};

export const validateUserRegistration = (req, res, next) => {
  const { name, email, password, address } = req.body;

  const nameError = validateName(name);
  if (nameError) return res.status(400).json({ error: nameError });

  const emailError = validateEmail(email);
  if (emailError) return res.status(400).json({ error: emailError });

  const addressError = validateAddress(address);
  if (addressError) return res.status(400).json({ error: addressError });

  const passwordError = validatePassword(password);
  if (passwordError) return res.status(400).json({ error: passwordError });

  next();
};
