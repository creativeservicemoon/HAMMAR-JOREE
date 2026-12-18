import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import './style.css';


  export default function App(); {
  const [language, setLanguage] = useState('English');
  const [menu, setMenu] = useState('Home');
 
  // Registration and login
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

// Supabase authentication
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Member Profile
  const [profile, setProfile] = useState({
    full_name: '',
    date_of_birth: '',
    gender: '',
    community: '',
    sub_community: '',
    district: '',
    state: '',
    country: 'India',
    education: '',
    occupation: '',
    marital_status: '',
    bio: '',
    partner_preferences: ''
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);

  // Dashboard navigation
  const [dashboardSection, setDashboardSection] = useState('Dashboard');

  // Load member profile from Supabase
  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      if (!session?.user?.id) {
        setProfileLoading(false);
        return;
      }

      setProfileLoading(true);

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle();

      if (!active) return;

      if (error) {
        console.error('Profile loading error:', error);
      } else if (data) {
        setProfile(prev => ({ ...prev, ...data }));
      }

      setProfileLoading(false);
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [session?.user?.id]);

  // Registration and login
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Supabase authentication
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  // Member Profile
const [profile, setProfile] = useState({
  full_name: '',
  date_of_birth: '',
  gender: '',
  community: '',
  sub_community: '',
  district: '',
  state: '',
  country: 'India',
  education: '',
  occupation: '',
  marital_status: '',
  bio: '',
  partner_preferences: ''
});

const [profileLoading, setProfileLoading] = useState(false);
const [profileSaving, setProfileSaving] = useState(false);

  // Dashboard navigation
  const [dashboardSection, setDashboardSection] = useState('Dashboard');

  // Check session and listen for authentication changes
  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (!error) {
        setSession(data.session);

        if (data.session?.user) {
          setMenu('Dashboard');
        } else {
          setMenu('Home');
        }
      }

      setAuthLoading(false);
    }

    checkSession();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!mounted) return;

      setSession(newSession);

      if (event === 'SIGNED_IN' && newSession?.user) {
        setMenu('Dashboard');
        setDashboardSection('Dashboard');
        setMessage('Welcome to HAMMAR JOREE!');
      }

      if (event === 'SIGNED_OUT') {
        setMenu('Home');
        setDashboardSection('Dashboard');
        setMessage('');
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Website translations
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

  // Website features
  const features = [
    ['👤', 'Member Profiles', 'Create your personal community profile.'],
    ['❤️', 'Find a Life Partner', 'Discover compatible people.'],
    ['🤝', 'Mutual Connections', 'Express interest and connect mutually.'],
    ['💬', 'Private Chat', 'Chat after a mutual match.'],
    ['⭐', 'Premium Membership', 'Explore additional membership benefits.'],
    ['🛡️', 'Community Safety', 'Respectful connections and member protection.']
  ];

  // Open website panels
  function openPanel(panel) {
    setMenu(panel);
    setMessage('');
    setPassword('');
    setConfirmPassword('');
  }

  // Registration
  async function handleRegister(e) {
    e.preventDefault();
    setMessage('');

    if (password.length < 8) {
      setMessage('Password must contain at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim()
          },
          emailRedirectTo: window.location.origin
        }
      });

      if (error) throw error;

      if (data.session) {
        setSession(data.session);
        setMenu('Dashboard');
        setMessage('Account created successfully! Welcome to HAMMAR JOREE.');
      } else {
        setMessage(
          'Registration successful! Please check your email and confirm your account before logging in.'
        );
        setMenu('Login');
      }

      setFullName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');

    } catch (error) {
      setMessage(error.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  // Login
  async function handleLogin(e) {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (error) throw error;

      setSession(data.session);
      setMenu('Dashboard');
      setDashboardSection('Dashboard');
      setMessage('Login successful! Welcome to HAMMAR JOREE.');

      setPassword('');
      setConfirmPassword('');

    } else if (data) {
  setProfile(prev => ({ ...prev, ...data }));
} else {
  setProfile(prev => ({
    ...prev,
    full_name: session.user.user_metadata?.full_name || ''
  }));
}

  // Logout
  async function handleLogout() {
    setLoading(true);
    setMessage('');

      // Profile field change
  function handleProfileChange(e) {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  }

  // Save profile
  async function handleSaveProfile(e) {
    e.preventDefault();
    if (!session?.user?.id) return;

    setProfileSaving(true);
    setMessage('');

    const payload = {
      id: session.user.id,
      full_name: profile.full_name,
      date_of_birth: profile.date_of_birth || null,
      gender: profile.gender,
      community: profile.community,
      sub_community: profile.sub_community,
      district: profile.district,
      state: profile.state,
      country: profile.country,
      education: profile.education,
      occupation: profile.occupation,
      marital_status: profile.marital_status,
      bio: profile.bio,
      partner_preferences: profile.partner_preferences,
      updated_at: new Date().toISOString()
    };

    const { error } = await supabase.from('profiles').upsert(payload);

    setMessage(error ? error.message : 'Profile saved successfully!');
    setProfileSaving(false);
  }

    {dashboardSection === 'My Profile' && (
  <>
    <h3>My Profile</h3>

    {profileLoading ? (
      <p>Loading your profile...</p>
    ) : (
      <form className="auth-form" onSubmit={handleSaveProfile}>
        <input name="full_name" placeholder="Full Name"
          value={profile.full_name || ''} onChange={handleProfileChange} required />

        <label>Date of Birth</label>
        <input type="date" name="date_of_birth"
          value={profile.date_of_birth || ''} onChange={handleProfileChange} required />

        <select name="gender" value={profile.gender || ''}
          onChange={handleProfileChange} required>
          <option value="">Gender</option>
          <option>Male</option>
          <option>Female</option>
          <option>Other</option>
        </select>

        <select name="community" value={profile.community || ''}
          onChange={handleProfileChange}>
          <option value="">Community</option>
          <option>Kanaujiya</option>
          <option>Mogahiya</option>
          <option>Belauver</option>
          <option>Rajak</option>
          <option>Other Bihari Community</option>
        </select>

        <input name="sub_community" placeholder="Sub-community (optional)"
          value={profile.sub_community || ''} onChange={handleProfileChange} />
        <input name="district" placeholder="District"
          value={profile.district || ''} onChange={handleProfileChange} />
        <input name="state" placeholder="State"
          value={profile.state || ''} onChange={handleProfileChange} />
        <input name="country" placeholder="Country"
          value={profile.country || ''} onChange={handleProfileChange} />
        <input name="education" placeholder="Education"
          value={profile.education || ''} onChange={handleProfileChange} />
        <input name="occupation" placeholder="Occupation"
          value={profile.occupation || ''} onChange={handleProfileChange} />

        <select name="marital_status" value={profile.marital_status || ''}
          onChange={handleProfileChange}>
          <option value="">Marital Status</option>
          <option>Never Married</option>
          <option>Divorced</option>
          <option>Widowed</option>
        </select>

        <textarea name="bio" rows="4" placeholder="About me"
          value={profile.bio || ''} onChange={handleProfileChange} />
        <textarea name="partner_preferences" rows="4"
          placeholder="What I am looking for in a partner"
          value={profile.partner_preferences || ''} onChange={handleProfileChange} />

        <button type="submit" className="primary" disabled={profileSaving}>
          {profileSaving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    )}

    <p>Email: {session.user.email}</p>
  </>
)}

  // Features section
  const featuresSection = (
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
  );

  // Show a loading message while checking authentication
  if (authLoading) {
    return (
      <div className="app">
        <main className="notice">
          <p>Checking your account. Please wait...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="app">

      {/* Header */}
      <header className="topbar">

        <a className="brand" href="#home" onClick={() => openPanel('Home')}>
  <img
    src="/hammar-joree-logo.png"
    alt="Hammar Joree Logo"
    className="brand-logo"
  />
  <span>
    HAMMAR JOREE
    <small>हमार जोड़ी</small>
  </span>
</a>

        <select
          value={language}
          onChange={e => setLanguage(e.target.value)}
          aria-label="Select language"
        >
          <option>English</option>
          <option>Hindi</option>
          <option>Bhojpuri</option>
        </select>

        {session ? (
          <button
            className="login"
            onClick={() => openPanel('Dashboard')}
          >
            Dashboard
          </button>
        ) : (
          <button
            className="login"
            onClick={() => openPanel('Login')}
          >
            {t.login}
          </button>
        )}

      </header>

      {/* Navigation */}
      <nav className="navigation">
        <a href="#home" onClick={() => openPanel('Home')}>Home</a>
        <a href="#community" onClick={() => openPanel('Home')}>Community</a>
        <a href="#about" onClick={() => openPanel('Home')}>About</a>
      </nav>

      <main>

        {/* Home page */}
        {menu === 'Home' && (
          <>
            <section className="hero" id="home">

              <div className="hero-content">

                <span className="eyebrow">
                  BIHARI COMMUNITY PLATFORM
                </span>

                <h1>{t.heading}</h1>

                <p>{t.intro}</p>

                {!session && (
                  <button
                    className="primary"
                    onClick={() => openPanel('Register')}
                  >
                    {t.join} →
                  </button>
                )}

                <p className="trust">
                  A place for community, friendship and meaningful relationships.
                </p>

              </div>

              <div className="hero-symbol">
                <span>♥</span>
                <strong>हमार जोड़ी</strong>
                <small>संग-साथ के नया सफर</small>
              </div>

            </section>

            {/* Community */}
            <section className="section" id="community">

              <span className="eyebrow">
                OUR ROOTS · OUR CONNECTIONS
              </span>

              <h2>{t.community}</h2>

              <p>
                Celebrating the diversity, traditions and culture of Bihari society.
              </p>

              <div className="community-tags">
                {[
                  'Kanaujiya',
                  'Mogahiya',
                  'Belauver',
                  'Rajak',
                  'Other Bihari Communities'
                ].map(x => (
                  <span key={x}>{x}</span>
                ))}
              </div>

            </section>

            {featuresSection}

            {/* About */}
            <section className="about" id="about">

              <h2>{t.about}</h2>

              <p>
                HAMMAR JOREE is being developed as a Bihari community and life
                partner platform, founded by Moon Das.
              </p>

              <p>
                Our goal is to encourage respectful connections while celebrating
                shared culture and community.
              </p>

            </section>
          </>
        )}

        {/* Registration and Login */}
        {(menu === 'Register' || menu === 'Login') && !session && (
          <div className="notice auth-panel">

            <button
              type="button"
              className="close-notice"
              onClick={() => openPanel('Home')}
              aria-label="Close"
            >
              ✕
            </button>

            <h2>
              {menu === 'Register'
                ? 'Create Your Account'
                : 'Welcome Back'}
            </h2>

            <p>
              {menu === 'Register'
                ? 'Join the HAMMAR JOREE community.'
                : 'Login to your HAMMAR JOREE account.'}
            </p>

            <form
              onSubmit={menu === 'Register' ? handleRegister : handleLogin}
              className="auth-form"
            >

              {menu === 'Register' && (
                <input
                  type="text"
                  placeholder="Full Name"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  autoComplete="name"
                  required
                />
              )}

              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

              <input
                type="password"
                placeholder="Password (minimum 8 characters)"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete={
                  menu === 'Register'
                    ? 'new-password'
                    : 'current-password'
                }
                minLength={8}
                required
              />

              {menu === 'Register' && (
                <input
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              )}

              <button
                type="submit"
                className="primary"
                disabled={loading}
              >
                {loading
                  ? 'Please wait...'
                  : menu === 'Register'
                    ? 'Create Your Account'
                    : 'Login'}
              </button>

            </form>

            {message && (
              <p className="auth-message" role="status">
                {message}
              </p>
            )}

            <p>
              {menu === 'Register'
                ? 'Already have an account?'
                : 'New to HAMMAR JOREE?'}
              {' '}

              <button
                type="button"
                className="auth-switch"
                onClick={() =>
                  openPanel(
                    menu === 'Register' ? 'Login' : 'Register'
                  )
                }
              >
                {menu === 'Register'
                  ? 'Login'
                  : 'Create Your Account'}
              </button>
            </p>

          </div>
        )}

        {/* Member Dashboard */}
        {menu === 'Dashboard' && session && (
          <section className="notice auth-panel">

            <span className="eyebrow">
              MEMBER AREA
            </span>

            <h2>Welcome to Hammar Joree!</h2>

            <p>
              Welcome, {session.user.user_metadata?.full_name || session.user.email}
            </p>

            <h3>Member Dashboard</h3>

            <div className="dashboard-menu">

              <button
                type="button"
                onClick={() => setDashboardSection('Dashboard')}
              >
                🏠 Dashboard
              </button>

              <button
                type="button"
                onClick={() => setDashboardSection('My Profile')}
              >
                👤 My Profile
              </button>

              <button
                type="button"
                onClick={() => setDashboardSection('Find a Life Partner')}
              >
                ❤️ Find a Life Partner
              </button>

              <button
                type="button"
                onClick={() => setDashboardSection('Community Members')}
              >
                🤝 Community Members
              </button>

            </div>

            <div className="dashboard-content">

              {dashboardSection === 'Dashboard' && (
                <>
                  <h3>Welcome to your Member Dashboard</h3>
                  <p>
                    Your Hammar Joree account is active.
                    Explore your community and manage your membership.
                  </p>
                </>
              )}

              {dashboardSection === 'My Profile' && (
                <>
                  <h3>My Profile</h3>
                  <p>
                    Your profile management section is ready for the next development phase.
                  </p>
                  <p>Email: {session.user.email}</p>
                </>
              )}

              {dashboardSection === 'Find a Life Partner' && (
                <>
                  <h3>Find a Life Partner</h3>
                  <p>
                    Discover compatible members. Member search will be
                    available after its development and database integration.
                  </p>
                </>
              )}

              {dashboardSection === 'Community Members' && (
                <>
                  <h3>Community Members</h3>
                  <p>
                    Community member discovery will be available in a future development phase.
                  </p>
                </>
              )}

            </div>

            <button
              type="button"
              className="login"
              onClick={handleLogout}
              disabled={loading}
            >
              {loading ? 'Please wait...' : 'Logout'}
            </button>

            {message && (
              <p className="auth-message" role="status">
                {message}
              </p>
            )}

          </section>
        )}

        {/* Fallback if session is missing */}
        {menu === 'Dashboard' && !session && (
          <div className="notice auth-panel">
            <h2>Please Login</h2>
            <p>Your session is not active. Please log in again.</p>
            <button
              className="primary"
              onClick={() => openPanel('Login')}
            >
              Login
            </button>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer>

        <strong>HAMMAR JOREE · हमार जोड़ी</strong>

        <p>Community & Life Partner Platform</p>

        <small>
          © 2026 Hammar Joree. All rights reserved.
        </small>

      </footer>

    </div>
  );
}
