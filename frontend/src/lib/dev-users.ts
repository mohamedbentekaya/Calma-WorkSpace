// DEV ONLY. Fake test accounts, created by backend/src/scripts/seed-users.ts
export const DEV_USERS = [
  { label: "Manager Test", email: "manager@test.com", role: "manager" },
  { label: "Payment Test", email: "payment@test.com", role: "payment_agent" },
  { label: "Monitoring Test", email: "monitoring@test.com", role: "monitoring_agent" },
  { label: "Student Test", email: "student@test.com", role: "customer (student)" },
  { label: "School Student Test", email: "school@test.com", role: "customer (secondary_school_student)" },
  { label: "Developer Test", email: "developer@test.com", role: "customer (developer)" },
  { label: "Entrepreneur Test", email: "entrepreneur@test.com", role: "customer (entrepreneur)" },
].map((u) => ({ ...u, password: "Password123!" }));