// Form Validation Helper Rules per Specification:
// Name: Min 20 characters, Max 60 characters.
// Address: Max 400 characters.
// Password: 8-16 characters, must include at least one uppercase letter and one special character.
// Email: Standard email validation rules.

export const validateName = (name) => {
  if (!name || typeof name !== 'string') return 'Name is required.';
  const trimmed = name.trim();
  if (trimmed.length < 20) return 'Name must be at least 20 characters long.';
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
  if (password.length < 8 || password.length > 16) {
    return 'Password must be between 8 and 16 characters.';
  }
  const hasUppercase = /[A-Z]/.test(password);
  if (!hasUppercase) {
    return 'Password must include at least one uppercase letter.';
  }
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  if (!hasSpecial) {
    return 'Password must include at least one special character.';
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
