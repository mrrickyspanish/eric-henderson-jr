import Image from "next/image";
import ContactForm from "@/components/ContactForm";
import YearFilm from "@/components/YearFilm";
import ReelFrame from "@/components/ReelFrame";
import News from "@/components/News";
import Ticker from "@/components/Ticker";
import { getStories } from "@/lib/news";
import SeasonChart from "@/components/SeasonChart";
import HeroVideo from "@/components/HeroVideo";
import {
  athlete, captain, cutout, facts, film, games, hudlEmbed, heroPhoto, heroVideo, hudlUrl, maxprepsUrl, offField, offers, portrait, press, season, totals,
} from "@/lib/athlete";

const yardsAgainst = (opponent: string) => games.find((g) => g.opponent === opponent)?.yards;
const offerList = new Intl.ListFormat("en-US").format(offers.map((o) => o.school));
const quoteStart = press[0].quote.slice(0, press[0].quote.lastIndexOf(press[0].pop));
const num = (n: number) => n.toLocaleString("en-US");

export const revalidate = 300;

export default async function Home() {
  const stories = await getStories();
  return (
    <>
      <a className="skip" href="#season">Skip to season stats</a>
      <Ticker stories={stories.filter((s) => s.ticker)} />
      <main>
        <section className={heroVideo ? "hero has-video" : heroPhoto ? "hero has-photo" : "hero"}>
          <nav className="nav wrap" aria-label="Page">
            <a href="#film">Film</a>
            <a href="#about">About</a>
            <a href="#season">Season</a>
            <a href="#news">News</a>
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
            <h1><span>Eric</span> <span>Henderson II</span></h1>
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

        <section id="film" className="film">
          <div className="wrap film-stage">
            <Image src={cutout.src} width={cutout.width} height={cutout.height} alt={cutout.alt}
              sizes="(min-width: 640px) 45vw, 65vw" className="cutout" />
            <h2><span className="year">{heroVideo ? <><span className="sr">2026</span><YearFilm src={heroVideo.src} /></> : "2026"}</span> <span className="what">season highlights</span></h2>
            <div className="film-front">
              <ReelFrame src={hudlEmbed(film.id)} title={`Eric Henderson II, ${film.title}`} jersey={athlete.jersey} />
              <a className="film-link" href={hudlUrl} target="_blank" rel="noopener noreferrer">See all film on Hudl</a>
            </div>
          </div>
        </section>

        <section id="about" className="about">
          <div className="about-grid">
            <div className="about-photo">
              <Image src={portrait.src} width={portrait.width} height={portrait.height} alt={portrait.alt}
                sizes="(min-width: 1440px) 720px, (min-width: 640px) 52vw, 168vw" className="portrait" />
            </div>
            <div className="about-quote">
              <blockquote>
                <p>&ldquo;{quoteStart}<span className="pop">{press[0].pop}&rdquo;</span></p>
                <footer>
                  Eric to the {press[0].outlet}, {press[0].date}.{" "}
                  <a href={press[0].link} target="_blank" rel="noopener noreferrer">{press[0].linkText}</a>
                </footer>
              </blockquote>
            </div>
            <div className="about-copy">
              <h2>About Eric</h2>
              <p>
                Eric Henderson II is a junior running back at {athlete.school} in {athlete.city}.
                He wears number {athlete.jersey}, plays for {athlete.coach} and graduates in {athlete.classYear}.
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

        <section className="off">
          <div className="off-grid">
            <h2>Off the field</h2>
            {offField.map((ph, i) => (
              <figure key={ph.src}>
                <Image src={ph.src} width={ph.width} height={ph.height} alt={ph.alt}
                  sizes={i ? "(min-width: 760px) 38vw, 100vw" : "(min-width: 760px) 58vw, 100vw"} />
                {ph.caption && <figcaption>{ph.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>

        <section id="season" className="season">
          <div className="wrap">
            <h2>{num(totals.yards)} yards in {totals.games} games</h2>
            <p className="lede">
              He cleared 100 in {totals.hundredGames} of them. That is{" "}
              {(totals.yards / totals.carries).toFixed(1)} yards a carry
              and {season.touchdowns} total touchdowns as a junior. Tap a bar marked
              Watch to see that game.
            </p>

            <SeasonChart />
            <p className="source">
              Stats from <a href={maxprepsUrl} target="_blank" rel="noopener noreferrer">MaxPreps</a>, entered by his coach.
            </p>
          </div>
        </section>

        <section className="captain">
          <Image src={captain.src} width={captain.width} height={captain.height} alt={captain.alt} sizes="(min-width: 1440px) 1440px, 100vw" />
          <h2>{captain.title}</h2>
        </section>

        <section id="news" className="news">
          <div className="wrap">
            <h2>The latest on Eric</h2>
            <News stories={stories} />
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
