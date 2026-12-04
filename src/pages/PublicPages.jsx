import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMarketplace } from "../MarketplaceContext.jsx";
import { Avatar, Button, Icon, PageIntro } from "../components.jsx";

function visibleProfessionals(store) {
  return store.technicians
    .filter((profile) => profile.verificationStatus === "approved")
    .map((profile) => {
      const user = store.users.find((item) => item.id === profile.userId);
      if (!user || user.status !== "active") return null;
      const ratings = store.reviews.filter((review) => review.technicianId === user.id);
      const rating = ratings.length
        ? ratings.reduce((sum, review) => sum + review.rating, 0) / ratings.length
        : 0;
      return { ...profile, ...user, rating, jobs: store.bookings.filter((booking) => booking.technicianId === user.id && booking.status === "completed").length };
    })
    .filter(Boolean);
}

function ProfessionalCard({ professional, onSelect, onBook }) {
  return (
    <article className="professional-card">
      <div className="professional-card__top">
        <Avatar name={professional.name} src={professional.profilePhoto} />
        <span className="verified-label"><Icon name="check" size={14} /> Verified</span>
      </div>
      <h3>{professional.name}</h3>
      <p className="muted">{professional.categories.join(" · ") || "Home services professional"}</p>
      <div className="professional-card__meta">
        <span><span className="star">★</span> {professional.rating ? professional.rating.toFixed(1) : "New"} ({professional.jobs} jobs)</span>
        <span><Icon name="location" size={15} />{professional.locations.slice(0, 2).join(", ") || "Accra"}</span>
      </div>
      <p className="price">From GHS {professional.price}/visit</p>
      <div className="professional-card__actions">
        <Button variant="secondary" onClick={onSelect}>View profile</Button>
        <Button onClick={onBook}>Book</Button>
      </div>
    </article>
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const { categories, ...store } = useMarketplace();
  const [query, setQuery] = useState("");
  const pros = visibleProfessionals({ ...store, categories });
  const activeCategories = categories.filter((category) => category.active);

  const submitSearch = (event) => {
    event.preventDefault();
    navigate("/find-professionals", { state: { query } });
  };
  const findCategory = (category) =>
    navigate("/find-professionals", { state: { category } });

  return (
    <main>
      <section className="hero">
        <div className="hero__inner page-width">
          <div className="hero__copy">
            <span className="hero__tag"><span className="hero__tag-dot" /> Home services, made dependable</span>
            <h1>A better fix<br />starts <span>right here.</span></h1>
            <p className="hero__description">Find a trusted professional or tell us what needs fixing. We’ll help you get it sorted.</p>
            <form className="hero-search" onSubmit={submitSearch}>
              <Icon name="search" size={20} />
              <label className="sr-only" htmlFor="hero-search">Search home services</label>
              <input id="hero-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="What needs fixing today?" />
              <Button type="submit">Find a professional</Button>
            </form>
            <div className="hero__trust">
              <span><Icon name="check" size={15} /> Vetted professionals</span>
              <span><Icon name="check" size={15} /> Clear estimates</span>
              <span><Icon name="check" size={15} /> Accra-wide service</span>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-art__sun" />
            <div className="hero-art__house"><div className="hero-art__roof" /><div className="hero-art__wall"><div className="hero-art__window" /><div className="hero-art__door" /></div></div>
            <div className="hero-art__tool hero-art__tool--one"><Icon name="wrench" size={24} /></div>
            <div className="hero-art__tool hero-art__tool--two"><Icon name="check" size={22} /> Vetted</div>
            <div className="hero-art__plant" />
          </div>
        </div>
      </section>

      <section className="section page-width">
        <div className="section-heading">
          <div><p className="eyebrow">HOW CAN WE HELP?</p><h2>Popular services</h2></div>
          <Link className="text-link" to="/find-professionals">Browse professionals <Icon name="arrow" size={17} /></Link>
        </div>
        <div className="category-grid">
          {activeCategories.map((category) => (
            <button className="category-card" key={category.id} type="button" onClick={() => findCategory(category.name)}>
              <span className="category-card__icon">{category.image ? <img src={category.image} alt="" /> : <Icon name={category.icon} size={22} />}</span>
              <span>{category.name}</span><Icon className="category-card__arrow" name="arrow" size={16} />
            </button>
          ))}
        </div>
      </section>

      <section className="section section--tinted">
        <div className="page-width">
          <div className="section-heading">
            <div><p className="eyebrow">TRUSTED IN YOUR NEIGHBOURHOOD</p><h2>Verified professionals</h2></div>
            <Link className="text-link" to="/find-professionals">See all <Icon name="arrow" size={17} /></Link>
          </div>
          {pros.length ? <div className="professional-grid professional-grid--home">
            {pros.slice(0, 3).map((professional) => <ProfessionalCard
              key={professional.id}
              professional={professional}
              onSelect={() => navigate("/find-professionals", { state: { professionalId: professional.id } })}
              onBook={() => navigate("/request-a-repair", { state: { technicianId: professional.id, category: professional.categories[0] } })}
            />)}
          </div> : <p className="muted">Professionals are being verified. Check back soon or submit a repair request for help.</p>}
        </div>
      </section>

      <section className="section page-width">
        <div className="section-heading section-heading--center"><div><p className="eyebrow">SIMPLE FROM START TO FINISH</p><h2>How FixIt works</h2></div></div>
        <div className="steps-grid">
          {[["01", "Describe or browse", "Tell us what’s wrong or choose a professional."], ["02", "Confirm the details", "Pick a time and get a clear request reference."], ["03", "Track your repair", "Follow updates and review the completed work."]].map(([number, title, description]) => (
            <article className="step-card" key={number}><span className="step-card__number">{number}</span><h3>{title}</h3><p>{description}</p></article>
          ))}
        </div>
      </section>
    </main>
  );
}

export function ProfessionalsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const store = useMarketplace();
  const pros = visibleProfessionals(store);
  const [query, setQuery] = useState(location.state?.query ?? "");
  const [category, setCategory] = useState(location.state?.category ?? "All services");
  const [area, setArea] = useState("All Accra locations");
  const [sort, setSort] = useState("rating");
  const [selectedId, setSelectedId] = useState(location.state?.professionalId ?? "");
  const activeCategories = store.categories.filter((item) => item.active);

  const results = useMemo(() => pros
    .filter((professional) => {
      const text = `${professional.name} ${professional.categories.join(" ")}`.toLowerCase();
      return text.includes(query.toLowerCase()) &&
        (category === "All services" || professional.categories.includes(category)) &&
        (area === "All Accra locations" || professional.locations.includes(area));
    })
    .sort((a, b) => sort === "price"
      ? a.price - b.price
      : (b.rating || 0) - (a.rating || 0) || b.jobs - a.jobs),
  [pros, query, category, area, sort]);
  const selected = results.find((professional) => professional.id === selectedId) ?? results[0];
  const book = (professional) => navigate("/request-a-repair", { state: { technicianId: professional.id, category: professional.categories[0] } });

  return (
    <main className="page-width page-main">
      <PageIntro eyebrow="FIND YOUR PROFESSIONAL" title="Find a trusted professional" description="Browse verified local tradespeople by service, neighbourhood, and rating." action={<Link className="button button--outline" to="/request-a-repair"><Icon name="wrench" size={17} /> Let FixIt match me</Link>} />
      <div className="filter-bar">
        <label className="search-field"><Icon name="search" size={19} /><span className="sr-only">Search professionals</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a name or service" /></label>
        <label className="select-field"><span className="sr-only">Filter by service</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option>All services</option>{activeCategories.map((item) => <option key={item.id}>{item.name}</option>)}</select></label>
        <label className="select-field"><span className="sr-only">Filter by neighbourhood</span><select value={area} onChange={(event) => setArea(event.target.value)}><option>All Accra locations</option>{[...new Set(pros.flatMap((professional) => professional.locations))].map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="select-field"><span className="sr-only">Sort professionals</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="rating">Highest rated</option><option value="price">Lowest call-out price</option></select></label>
      </div>
      <p className="results-count" aria-live="polite">{results.length} verified professional{results.length === 1 ? "" : "s"} {area === "All Accra locations" ? "in Accra" : `in ${area}`}</p>
      {!results.length ? <div className="empty-state"><span className="empty-state__icon"><Icon name="search" size={24} /></span><h2>No professionals match those filters</h2><p>Reset filters or submit a repair request and FixIt will help find a match.</p><Button variant="secondary" onClick={() => { setQuery(""); setCategory("All services"); setArea("All Accra locations"); }}>Reset filters</Button></div> : (
        <div className="directory-layout">
          <div className="professional-grid">{results.map((professional) => <ProfessionalCard key={professional.id} professional={professional} onSelect={() => setSelectedId(professional.id)} onBook={() => book(professional)} />)}</div>
          <aside className="profile-panel" aria-label="Professional details">
            <div className="profile-panel__person"><Avatar name={selected.name} src={selected.profilePhoto} large /><div><span className="verified-label"><Icon name="check" size={14} /> Ghana Card verified</span><h2>{selected.name}</h2><p>{selected.categories.join(" · ")}</p></div></div>
            <div className="profile-stats"><div><strong>★ {selected.rating ? selected.rating.toFixed(1) : "New"}</strong><span>{selected.jobs} completed jobs</span></div><div><strong>GHS {selected.price}+</strong><span>Estimated call-out</span></div></div>
            <p className="profile-panel__bio">{selected.bio || "A FixIt professional ready to help with home repairs."}</p>
            <p className="availability"><Icon name="calendar" size={17} />{selected.availableDays.join(", ") || "Availability by request"}</p>
            <Button className="button--wide" onClick={() => book(selected)}>Book this professional <Icon name="arrow" size={17} /></Button>
          </aside>
        </div>
      )}
    </main>
  );
}
