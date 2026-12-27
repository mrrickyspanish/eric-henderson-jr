import "./newsroom.css";
import { loadQueue } from "./actions";
import { Desk, SignIn } from "./Desk";

export const dynamic = "force-dynamic";
export const metadata = { title: "Newsroom | Eric Henderson Jr.", robots: { index: false, follow: false } };

export default async function Newsroom() {
  const queue = await loadQueue();
  return (
    <main className="desk">
      <h1>Newsroom</h1>
      {queue ? <Desk {...queue} /> : <SignIn />}
    </main>
  );
}
