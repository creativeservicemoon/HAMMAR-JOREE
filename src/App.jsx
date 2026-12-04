import React, { useState } from 'react';
import './style.css';

export default function App() {
  const [language, setLanguage] = useState('English');
  const [menu, setMenu] = useState('Home');

  const copy = {
    English: {
      heading: 'Find your connection. Celebrate your community.',
      intro: 'A community platform created for people of Bihari society to connect, discover friendships and find a life partner.',
      join: 'Create Your Account',
      login: 'Login',
      community: 'Our Community',
      features: 'What You Can Discover',
      about: 'About Hammar Joree'
    },
    Hindi: {
      heading: 'अपना रिश्ता खोजें, अपनी संस्कृति से जुड़ें।',
      intro: 'बिहारी समाज के लोगों के लिए एक सामुदायिक मंच, जहाँ आप दोस्ती और जीवनसाथी की तलाश कर सकते हैं।',
      join: 'अपना खाता बनाएं',
      login: 'लॉगिन',
      community: 'हमारा समाज',
      features: 'हमारी सुविधाएं',
      about: 'हमार जोड़ी के बारे में'
    },
    Bhojpuri: {
      heading: 'आपन रिश्ता खोजीं, आपन समाज से जुड़ीं।',
      intro: 'बिहारी समाज के लोग खातिर एगो सामुदायिक मंच, जहाँ दोस्ती आ जीवनसाथी के तलाश कर सकत बानी।',
      join: 'आपन खाता बनाईं',
      login: 'लॉगिन',
      community: 'हमार समाज',
      features: 'हमार सुविधा',
      about: 'हमार जोड़ी के बारे में'
    }
  };

  const t = copy[language];

  const features = [
    ['👤', 'Member Profiles', 'Create your personal community profile.'],
    ['❤️', 'Find a Life Partner', 'Discover compatible people.'],
    ['🤝', 'Mutual Connections', 'Express interest and connect mutually.'],
    ['💬', 'Private Chat', 'Chat after a mutual match.'],
    ['⭐', 'Premium Membership', 'Explore additional membership benefits.'],
    ['🛡️', 'Community Safety', 'Respectful connections and member protection.']
  ];

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#home">
          <span className="brand-icon">♥</span>
          <span>HAMMAR JOREE<small>हमार जोड़ी</small></span>
        </a>
        <select value={language} onChange={e => setLanguage(e.target.value)}>
          <option>English</option>
          <option>Hindi</option>
          <option>Bhojpuri</option>
        </select>
        <button className="login" onClick={() => setMenu('Login')}>{t.login}</button>
      </header>

      <nav className="navigation">
        {['Home', 'Community', 'About'].map(item => (
          <a key={item} href={'#' + item.toLowerCase()}>{item}</a>
        ))}
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">BIHARI COMMUNITY PLATFORM</span>
            <h1>{t.heading}</h1>
            <p>{t.intro}</p>
            <button className="primary" onClick={() => setMenu('Register')}>
              {t.join} →
            </button>
            <p className="trust">A place for community, friendship and meaningful relationships.</p>
          </div>
          <div className="hero-symbol">
            <span>♥</span>
            <strong>हमार जोड़ी</strong>
            <small>संग-साथ के नया सफर</small>
          </div>
        </section>

        <section className="section" id="community">
          <span className="eyebrow">OUR ROOTS · OUR CONNECTIONS</span>
          <h2>{t.community}</h2>
          <p>Celebrating the diversity, traditions and culture of Bihari society.</p>
          <div className="community-tags">
            {['Kanaujiya', 'Mogahiya', 'Belauver', 'Rajak', 'Other Bihari Communities'].map(x => (
              <span key={x}>{x}</span>
            ))}
          </div>
        </section>

        <section className="section features">
          <span className="eyebrow">CONNECT · DISCOVER · GROW</span>
          <h2>{t.features}</h2>
          <div className="feature-grid">
            {features.map(([icon, title, detail]) => (
              <article className="feature-card" key={title}>
                <span>{icon}</span>
                <h3>{title}</h3>
                <p>{detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="about" id="about">
          <h2>{t.about}</h2>
          <p>HAMMAR JOREE is being developed as a Bihari community and life partner platform, founded by Moon Das.</p>
          <p>Our goal is to encourage respectful connections while celebrating shared culture and community.</p>
        </section>

        {menu !== 'Home' && (
          <div className="notice">
            <button onClick={() => setMenu('Home')}>✕</button>
            <h3>{menu}</h3>
            <p>This feature is planned for the next development phase.</p>
            <p>Secure registration and login will be enabled after backend integration.</p>
          </div>
        )}
      </main>

      <footer>
        <strong>HAMMAR JOREE · हमार जोड़ी</strong>
        <p>Community & Life Partner Platform</p>
        <small>© 2026 Hammar Joree. All rights reserved.</small>
      </footer>
    </div>
  );
}
