// Service layer: business logic. Talks to a repository (if the module has one), never to req/res.
const getHealth = () => ({
  status: "ok",
  uptime: process.uptime(),
  timestamp: new Date().toISOString(),
});

export const HealthService = { getHealth };
