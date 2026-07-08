AGC Premium Analytics Pack

Replace/copy these files into C:\Users\HP\agc-app.

Backend:
- backend/server.js
- backend/src/controllers/analyticsController.js
- backend/src/routes/analyticsRoutes.js

Frontend:
- frontend/src/components/PremiumAnalytics.jsx
- frontend/src/components/PremiumAnalytics.css
- frontend/src/components/Dashboard.jsx
- frontend/src/components/RL_Dashboard.jsx

Then restart:
1) backend: cd C:\Users\HP\agc-app\backend && npm run dev
2) frontend: cd C:\Users\HP\agc-app\frontend && npm start

Graphs are connected to MongoDB through:
GET /api/analytics/overview
