import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import './style.css';


export default function App() {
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

  // Dashboard navigation
const [dashboardSection, setDashboardSection] = useState('Dashboard');
const [isAdmin, setIsAdmin] = useState(false);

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
// Community Members

const [communityMembers, setCommunityMembers] = useState([]);
const [communityLoading, setCommunityLoading] = useState(false);
const [communitySearch, setCommunitySearch] = useState('');  

const [pendingMembers, setPendingMembers] = useState([]);
const [pendingLoading, setPendingLoading] = useState(false);
const [adminActionLoading, setAdminActionLoading] = useState('');  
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

useEffect(() => {
  let active = true;

  async function loadProfile() {
    if (!session?.user?.id) return;

    setProfileLoading(true);

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .maybeSingle();

    if (!active) return;

    if (error) {
      console.error('Profile loading error:', error);
      setMessage('Unable to load your profile.');
    } else if (data) {
  setIsAdmin(data.is_admin === true);
      
      setProfile(prev => ({
        ...prev,
        ...data
      }));
    }

    setProfileLoading(false);
  }

  loadProfile();

  return () => {
    active = false;
  };
}, [session]);
   // Load admin-approved community members
useEffect(() => {
  let active = true;

  async function loadCommunityMembers() {
    if (
      dashboardSection !== 'Community Members' ||
      !session?.user?.id
    ) {
      return;
    }

    setCommunityLoading(true);

    const { data, error } = await supabase
      .from('profiles')
      .select(`
        id,
        full_name,
        gender,
        community,
        sub_community,
        district,
        state,
        country,
        education,
        occupation,
        profile_photo
      `)
      .eq('status', 'approved')
      .neq('id', session.user.id)
      .order('full_name', { ascending: true });

    if (!active) return;

    if (error) {
      console.error('Community members loading error:', error);
      setMessage('Unable to load community members.');
      setCommunityMembers([]);
    } else {
      setCommunityMembers(data || []);
    }

    setCommunityLoading(false);
  }

  loadCommunityMembers();

  return () => {
    active = false;
  };
}, [dashboardSection, session]);  
  
  // Load pending members for Founder / Admin
  useEffect(() => {
    let active = true;

    async function loadPendingMembers() {
      if (
        dashboardSection !== 'Admin Panel' ||
        !session?.user?.id ||
        !isAdmin
      ) {
        return;
      }

      setPendingLoading(true);

      const { data, error } = await supabase
        .from('profiles')
        .select(`
          id,
          full_name,
          email,
          community,
          sub_community,
          district,
          state,
          country,
          created_at
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: true });

      if (!active) return;

      if (error) {
        console.error('Pending members loading error:', error);
        setMessage('Unable to load pending members.');
        setPendingMembers([]);
      } else {
        setPendingMembers(data || []);
      }

      setPendingLoading(false);
    }

    loadPendingMembers();

    return () => {
      active = false;
    };
  }, [dashboardSection, session, isAdmin]);

// Approve or reject pending members
async function updateMemberStatus(memberId, newStatus) {
  if (!isAdmin || !session?.user?.id) {
    setMessage('Administrator access required.');
    return;
  }

  const confirmed = window.confirm(
    `Are you sure you want to ${newStatus} this member?`
  );

  if (!confirmed) return;

  setAdminActionLoading(memberId);

  const { data, error } = await supabase
    .from('profiles')
    .update({ status: newStatus })
    .eq('id', memberId)
    .eq('status', 'pending')
    .select('id');

  if (error) {
    console.error('Member approval error:', error);
    setMessage('Unable to update member status.');
  } else if (!data || data.length === 0) {
    setMessage('Member status was not changed. Please refresh.');
  } else {
    setMessage(
      newStatus === 'approved'
        ? 'Member approved successfully!'
        : 'Member rejected successfully!'
    );

    setPendingMembers(prev =>
      prev.filter(member => member.id !== memberId)
    );
  }

  setAdminActionLoading('');
}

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

    } catch (error) {
      setMessage(error.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  // Logout
  async function handleLogout() {
    setLoading(true);
    setMessage('');

    try {
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      setSession(null);
      setMenu('Home');
      setDashboardSection('Dashboard');
      setMessage('');

    } catch (error) {
      setMessage(error.message || 'Logout failed.');
    } finally {
      setLoading(false);
    }
  }

 async function handleSaveProfile(e) {
  e.preventDefault();

  if (!session?.user?.id) {
    setMessage('Please login first.');
    return;
  }

  setProfileSaving(true);
  setMessage('');

  const { error } = await supabase
    .from('profiles')
    .upsert({
      id: session.user.id,
      email: session.user.email,
      ...profile
    }, {
      onConflict: 'id'
    });

  if (error) {
    setMessage('Profile save failed: ' + error.message);
  } else {
    setMessage('Your profile has been saved successfully!');
  }

  setProfileSaving(false);
}
  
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

  <a className="brand" href="#home">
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

    <span className="eyebrow">MEMBER AREA</span>

    <h2>Welcome to Hammar Joree!</h2>

    <p>
      Welcome, {session.user.user_metadata?.full_name || session.user.email}
    </p>

    <h3>Member Dashboard</h3>

    {/* Dashboard Navigation */}
    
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
  {isAdmin && (
    <button
      type="button"
      onClick={() => setDashboardSection('Admin Panel')}
    >
      🛡️ Admin Panel
    </button>
  )}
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
      {/* Admin Panel */}
      {isAdmin && dashboardSection === 'Admin Panel' && (
        <>
          <h3>🛡️ HAMMAR JOREE Admin Panel</h3>
          <p>Welcome, Founder / Administrator.</p>

          <h4>Member Approval Management</h4>

{pendingLoading ? (
  <p>Loading pending members...</p>
) : pendingMembers.length === 0 ? (
  <p>No pending member registrations found.</p>
) : (
  <div className="pending-members-list">
    {pendingMembers.map((member) => (
      <div key={member.id} className="member-card">
        <h4>{member.full_name || 'Unnamed Member'}</h4>
        <p>Email: {member.email || 'Not available'}</p>
        <p>Community: {member.community || 'Not provided'}</p>
        <p>District: {member.district || 'Not provided'}</p>
        <p>State: {member.state || 'Not provided'}</p>
        <p>Status: Pending</p>

<div className="admin-member-actions">
  <button
    type="button"
    disabled={adminActionLoading === member.id}
    onClick={() => updateMemberStatus(member.id, 'approved')}
  >
    {adminActionLoading === member.id
      ? 'Please wait...'
      : '✅ Approve'}
  </button>

  <button
    type="button"
    disabled={adminActionLoading === member.id}
    onClick={() => updateMemberStatus(member.id, 'rejected')}
  >
    {adminActionLoading === member.id
      ? 'Please wait...'
      : '❌ Reject'}
  </button>
</div>

</div>
    ))}
  </div>
)}
        </>
      )}
      {/* My Profile */}
      {dashboardSection === 'My Profile' && (
        <>
          <h3>My Profile</h3>

          {profileLoading ? (
            <p>Loading your profile...</p>
          ) : (
            <form
              className="auth-form"
              onSubmit={handleSaveProfile}
            >

              <p>Email: {session.user.email}</p>

              {[
                ['full_name', 'Full Name'],
                ['date_of_birth', 'Date of Birth'],
                ['gender', 'Gender'],
                ['community', 'Community'],
                ['sub_community', 'Sub-community'],
                ['district', 'District'],
                ['state', 'State'],
                ['country', 'Country'],
                ['education', 'Education'],
                ['occupation', 'Occupation'],
                ['marital_status', 'Marital Status']
              ].map(([field, label]) => (
                <label key={field}>
                  {label}
                  <input
                    type={field === 'date_of_birth' ? 'date' : 'text'}
                    value={profile[field] || ''}
                    onChange={e =>
                      setProfile(prev => ({
                        ...prev,
                        [field]: e.target.value
                      }))
                    }
                  />
                </label>
              ))}

              <label>
                About Me
                <textarea
                  value={profile.bio || ''}
                  onChange={e =>
                    setProfile(prev => ({
                      ...prev,
                      bio: e.target.value
                    }))
                  }
                />
              </label>

              <label>
                Partner Preferences
                <textarea
                  value={profile.partner_preferences || ''}
                  onChange={e =>
                    setProfile(prev => ({
                      ...prev,
                      partner_preferences: e.target.value
                    }))
                  }
                />
              </label>

              <button
                type="submit"
                className="primary"
                disabled={profileSaving}
              >
                {profileSaving ? 'Saving...' : 'Save Profile'}
              </button>

            </form>
          )}
        </>
      )}

{/* Find a Life Partner */}
{dashboardSection === 'Find a Life Partner' && (
  <>
    <h3>❤️ Find a Life Partner</h3>
    <p>
      Discover compatible members of the Bihari community.
    </p>
  </>
)}

{/* Community Members */}
{dashboardSection === 'Community Members' && (
  <>
    <h3>🤝 Community Members</h3>

    <p>
      Discover and connect with approved members
      of the Hammar Joree community.
    </p>

    <input
      type="search"
      placeholder="Search by name, district or state..."
      value={communitySearch}
      onChange={e => setCommunitySearch(e.target.value)}
    />

    {communityLoading ? (
      <p>Loading community members...</p>
    ) : (
      <>
        {communityMembers
          .filter(member =>
            [
              member.full_name,
              member.community,
              member.sub_community,
              member.district,
              member.state
            ]
              .filter(Boolean)
              .join(' ')
              .toLowerCase()
              .includes(communitySearch.toLowerCase())
          )
          .map(member => (
            <div className="notice" key={member.id}>

              {member.profile_photo && (
                <img
                  src={member.profile_photo}
                  alt="Member profile"
                  className="brand-logo"
                />
              )}

              <h3>{member.full_name || 'Hammar Joree Member'}</h3>

              <p>
                {member.community}
                {member.sub_community
                  ? ` · ${member.sub_community}`
                  : ''}
              </p>

              <p>
                📍 {[member.district, member.state, member.country]
                  .filter(Boolean)
                  .join(', ')}
              </p>

              {member.education && (
                <p>Education: {member.education}</p>
              )}

              {member.occupation && (
                <p>Occupation: {member.occupation}</p>
              )}

            </div>
          ))}

        {communityMembers.filter(member =>
          [
            member.full_name,
            member.community,
            member.sub_community,
            member.district,
            member.state
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(communitySearch.toLowerCase())
        ).length === 0 && (
          <p>No matching approved members found.</p>
        )}
      </>
    )}
  </>
)}
    </div>

    {/* Logout */}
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
