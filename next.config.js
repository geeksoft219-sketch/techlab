module.exports = {
  reactStrictMode: true,
  // NEXT_API_URL is set in Vercel without the NEXT_PUBLIC_ prefix, so map it here
  // to make it available in the browser bundle at build time.
  env: {
    NEXT_PUBLIC_API_URL:
      process.env.NEXT_PUBLIC_API_URL ||
      process.env.NEXT_API_URL ||
      "https://techlab-beige.vercel.app",
  },
};
