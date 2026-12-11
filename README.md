# Attendance Application Generator

A responsive university attendance application generator supporting English and Bangla formal letters, built with React, Tailwind CSS, and an optional Gemini wording improvement endpoint.

## Deployment on Vercel

1. Push this repository to GitHub and import it into Vercel.
2. Set `GEMINI_API_KEY` in Vercel → Settings → Environment Variables.
3. Deploy — Vite builds the frontend into `dist/` and `/api/gemini` runs as a Vercel Node.js serverless function.
