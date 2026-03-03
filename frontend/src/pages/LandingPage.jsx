import { useNavigate } from "react-router-dom";
import logoAplikasi from "../assets/logoaplikasi.png";
import logoSmk from "../assets/logosmk.png";
import HeroCarousel from "../components/HeroCarousel";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMapMarkerAlt, faPhone, faEnvelope, faClock } from '@fortawesome/free-solid-svg-icons';
import { faFacebookF, faInstagram, faYoutube, faTwitter } from '@fortawesome/free-brands-svg-icons';

export default function LandingPage() {
  const navigate = useNavigate();
  const goToLogin = () => { navigate("/login"); };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <nav className="lp-nav">
        <div className="lp-nav-brand">
          <img src={logoAplikasi} alt="Ei-Book"/>
          <div>
            <div className="lp-brand-name">Ei-Book</div>
            <div className="lp-brand-sub">Perpustakaan Digital</div>
          </div>
        </div>
        <div className="lp-nav-btns">
          <button className="btn-login">Masuk</button>
          <div className="login-dropdown">
            <button className="dropdown-item" onClick={goToLogin}>
              <span>🔑</span>
              <span>Masuk sebagai Admin</span>
            </button>
            <button className="dropdown-item" onClick={goToLogin}>
              <span>👨💼</span>
              <span>Masuk sebagai Petugas</span>
            </button>
          </div>
        </div>
      </nav>

      <HeroCarousel />

      <div style={{ flex: 1 }} />

      <footer className="lp-footer">
        <div className="lp-footer-content">
          <div className="lp-footer-grid">
            <div>
              <div className="lp-footer-brand">
                <img src={logoSmk} alt="Logo SMK" className="lp-footer-logo"/>
                <div className="lp-footer-brand-text">
                  <h3>SMK Negeri 3 Banjar</h3>
                  <p>Perpustakaan Digital</p>
                </div>
              </div>
              <div className="lp-footer-about">
                <p>Platform digital pengelolaan perpustakaan yang modern, efisien, dan mudah digunakan untuk mendukung kegiatan literasi sekolah.</p>
              </div>
            </div>

            <div className="lp-footer-section">
              <h4>Menu Utama</h4>
              <div className="lp-footer-links">
                <a href="#">→ Beranda</a>
                <a href="#">→ Tentang</a>
                <a href="#">→ Panduan</a>
                <a onClick={goToLogin} style={{cursor:'pointer'}}>→ Login</a>
              </div>
            </div>

            <div className="lp-footer-section">
              <h4>Informasi</h4>
              <div className="lp-footer-links">
                <a href="#">→ FAQ</a>
                <a href="#">→ Syarat & Ketentuan</a>
                <a href="#">→ Kebijakan Privasi</a>
                <a href="#">→ Kontak</a>
              </div>
            </div>

            <div className="lp-footer-section">
              <h4>Hubungi Kami</h4>
              <div className="lp-footer-contact">
                <div className="lp-footer-contact-item">
                  <FontAwesomeIcon icon={faMapMarkerAlt} style={{ fontSize: 20 }} />
                  <span>Jl. Tentara Pelajar No.1<br/>Banjar, Jawa Barat 46311</span>
                </div>
                <div className="lp-footer-contact-item">
                  <FontAwesomeIcon icon={faPhone} style={{ fontSize: 20 }} />
                  <span>(0265) 741084</span>
                </div>
                <div className="lp-footer-contact-item">
                  <FontAwesomeIcon icon={faEnvelope} style={{ fontSize: 20 }} />
                  <span>info@smkn3banjar.sch.id</span>
                </div>
                <div className="lp-footer-contact-item">
                  <FontAwesomeIcon icon={faClock} style={{ fontSize: 20 }} />
                  <span>Senin - Jumat: 08.00 - 16.00</span>
                </div>
              </div>
              <div className="lp-footer-social">
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"><FontAwesomeIcon icon={faFacebookF} style={{ fontSize: 20 }} /></a>
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"><FontAwesomeIcon icon={faInstagram} style={{ fontSize: 20 }} /></a>
                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer"><FontAwesomeIcon icon={faYoutube} style={{ fontSize: 20 }} /></a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"><FontAwesomeIcon icon={faTwitter} style={{ fontSize: 20 }} /></a>
              </div>
            </div>
          </div>

          <div className="lp-footer-bottom">
            <p>© 2024 <span className="highlight">Ei-Book</span> · SMK Negeri 3 Banjar · All Rights Reserved</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
