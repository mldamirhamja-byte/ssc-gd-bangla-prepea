# Netlify build configuration — client/ ফোল্ডার থেকে deploy
[build]
  command = "npm run build"
  publish = "dist"

# SPA fallback — সব রুট index.html-এ পাঠাও
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
