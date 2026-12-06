import UserStatus from "../components/shared/UserStatus";

export default function HomePage() {
  return (
    <main className="page home">
      <h1>Calma WorkSpace</h1>
      <p>Coworking and Study Space Reservation System</p>
      <UserStatus />
    </main>
  );
}