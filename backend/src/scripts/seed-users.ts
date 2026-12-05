import { auth } from "../lib/auth.js";
import { pool } from "../db/pool.js";

// DEV ONLY. Deletes ALL users and creates the test users.
if (process.env.NODE_ENV === "production") {
  console.error("Refusing to run in production.");
  process.exit(1);
}

const PASSWORD = "Password123!";

type Category = "student" | "secondary_school_student" | "developer" | "entrepreneur";

const testUsers: { name: string; email: string; role: string; category: Category | null }[] = [
  { name: "Manager Test", email: "manager@test.com", role: "manager", category: null },
  { name: "Payment Test", email: "payment@test.com", role: "payment_agent", category: null },
  { name: "Monitoring Test", email: "monitoring@test.com", role: "monitoring_agent", category: null },
  { name: "Student Test", email: "student@test.com", role: "customer", category: "student" },
  { name: "School Student Test", email: "school@test.com", role: "customer", category: "secondary_school_student" },
  { name: "Developer Test", email: "developer@test.com", role: "customer", category: "developer" },
  { name: "Entrepreneur Test", email: "entrepreneur@test.com", role: "customer", category: "entrepreneur" },
];

async function main() {
  // sessions and accounts are deleted automatically (ON DELETE CASCADE)
  await pool.query("DELETE FROM reservations");
  await pool.query("DELETE FROM users");
  await pool.query("DELETE FROM verifications");
  console.log("Old users deleted.");

  for (const u of testUsers) {
    // Better Auth requires profileCategory at signup, so staff use "student" first
    await auth.api.signUpEmail({
      body: {
        name: u.name,
        email: u.email,
        password: PASSWORD,
        profileCategory: u.category ?? "student",
      },
    });

    // Staff: set the real role and remove the category
    if (u.role !== "customer") {
      await pool.query(
        "UPDATE users SET role = $1, profile_category = NULL WHERE email = $2",
        [u.role, u.email]
      );
    }
    console.log("Created:", u.email, "->", u.role);
  }

  // signup created sessions, clear them so everybody starts logged out
  await pool.query("DELETE FROM sessions");
  console.log("Done.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());