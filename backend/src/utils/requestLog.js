export const getSafeRequestPath = (req) =>
  req.path.replace(
    /^\/api\/auth\/verify-reset-token\/[^/]+$/,
    '/api/auth/verify-reset-token/[redacted]'
  );
