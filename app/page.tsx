import Image from "next/image";
import ContactForm from "@/components/ContactForm";
import HeroVideo from "@/components/HeroVideo";
import {
  athlete, facts, film, filmEmbedUrl, games, heroPhoto, heroVideo, hudlUrl, maxprepsUrl, offers, portrait, press, season, totals,
} from "@/lib/athlete";

const FIELD = 250; // yards across the season chart
const yardsAgainst = (opponent: string) => games.find((g) => g.opponent === opponent)?.yards;
const offerList = new Intl.ListFormat("en-US").format(offers.map((o) => o.school));
const num = (n: number) => n.toLocaleString("en-US");

export default function Home() {
  return (
    <>
      <a className="skip" href="#season">Skip to season stats</a>
      <main>
        <section className={heroVideo ? "hero has-video" : heroPhoto ? "hero has-photo" : "hero"}>
          <nav className="nav wrap" aria-label="Page">
            <a href="#about">About</a>
            <a href="#season">Season</a>
            <a href="#film">Film</a>
            <a href="#offers">Offers</a>
            <a href="#contact">Contact</a>
          </nav>
          {heroVideo ? (
            <HeroVideo {...heroVideo} />
          ) : heroPhoto ? (
            <Image src={heroPhoto} alt={athlete.name} fill priority className="hero-photo" />
          ) : (
            <span className="hero-number" aria-hidden="true">{athlete.jersey}</span>
          )}
          <div className="wrap hero-copy">
            <h1><span>Eric</span> <span>Henderson Jr.</span></h1>
            <p className="hero-line">
              {athlete.position}, class of {athlete.classYear}. {athlete.school}, {athlete.city}.
              {" "}{athlete.height}, {athlete.weight}.
            </p>
            <div className="actions">
              <a className="btn btn-white" href="#film">Watch film</a>
              <a className="btn btn-line" href="#contact">Contact Eric&rsquo;s family</a>
            </div>
          </div>
        </section>

        <section id="about" className="about">
          <div className="wrap about-grid">
            <Image src={portrait.src} width={portrait.width} height={portrait.height} alt={portrait.alt}
              sizes="(min-width: 640px) 440px, 100vw" className="portrait" />
            <div className="about-copy">
              <h2>About Eric</h2>
              <p>
                Eric Henderson Jr. is a junior running back at {athlete.school} in {athlete.city}.
                He wears number {athlete.jersey} and graduates in {athlete.classYear}.
              </p>
              <p>
                In October, Kenwood held him to {yardsAgainst("Kenwood")} yards, his lowest total of the
                season. Six days later he ran for {yardsAgainst("Taft")} yards and three touchdowns
                in a 28-14 win over Taft.
              </p>
              <p>He has offers from {offerList}.</p>
              <dl>
                {facts.map((f) => (
                  <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section id="season" className="season">
          <div className="wrap">
            <h2>{num(totals.yards)} yards in {totals.games} games</h2>
            <p className="lede">
              He cleared 100 in {totals.hundredGames} of them. That is{" "}
              {(totals.yards / totals.carries).toFixed(1)} yards a carry
              and {season.touchdowns} total touchdowns as a junior.
            </p>

            <div className="chart" role="table" aria-label="Rushing yards by game, 2026">
              <div className="chart-head" aria-hidden="true">
                <span /><div className="scale"><i style={{ left: "40%" }}>100 yards</i><i style={{ left: "80%" }}>200</i></div>
              </div>
              {games.map((g) => (
                <div className="row" role="row" key={g.date}>
                  <div className="who" role="rowheader">
                    <strong>{g.opponent}</strong>
                    <span>{g.date}, {g.carries} carries</span>
                  </div>
                  <div className="lane" role="cell">
                    <div className={g.yards >= 100 ? "run" : "run short"} style={{ width: `${(g.yards / FIELD) * 100}%` }}>
                      <b>{g.yards}<span className="sr"> yards</span></b>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p className="source">
              Stats from <a href={maxprepsUrl} target="_blank" rel="noopener noreferrer">MaxPreps</a>, entered by his coach.
            </p>
          </div>
        </section>

        <section id="film" className="film">
          <div className="wrap film-grid">
            <div className="film-player">
              <h2>{film.title}</h2>
              <iframe src={filmEmbedUrl} title={`Eric Henderson Jr., ${film.title}`} loading="lazy" allow="fullscreen; picture-in-picture" allowFullScreen />
              <a className="btn btn-red" href={hudlUrl} target="_blank" rel="noopener noreferrer">See all film on Hudl</a>
            </div>
            <blockquote>
              <p>&ldquo;{press[0].quote}&rdquo;</p>
              <footer>
                Eric to the {press[0].outlet}, {press[0].date}.{" "}
                <a href={press[0].link} target="_blank" rel="noopener noreferrer">{press[0].linkText}</a>
              </footer>
            </blockquote>
          </div>
        </section>

        <section id="offers" className="offers">
          <div className="wrap">
            <h2>Offers</h2>
            <ul>
              {offers.map((o) => (
                <li key={o.school}><strong>{o.school}</strong><span>{o.detail}</span></li>
              ))}
            </ul>
          </div>
        </section>

        <section id="contact" className="contact">
          <div className="wrap contact-grid">
            <div>
              <h2>Talk to the family first</h2>
              <p className="lede">
                Coaches, brands and media all start here. Messages go to Eric&rsquo;s
                family, who handle every conversation about recruiting and NIL.
              </p>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
      <footer className="foot">
        <div className="wrap">
          <span>{athlete.name}</span>
          <span><a href="/privacy">Privacy</a></span>
          <span>Site by <a href="https://creativeeyestudios.com">Creative Eye Studios</a></span>
        </div>
      </footer>
    </>
  );
}
