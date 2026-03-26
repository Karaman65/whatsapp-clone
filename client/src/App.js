import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './App.css';

const API = 'http://localhost:5000/api';

// SVG Icons
const Icons = {
  menu: <svg viewBox="0 0 24 24" height="24" width="24" preserveAspectRatio="xMidYMid meet"><path fill="#aebac1" d="M12 7a2 2 0 1 0-.001-4.001A2 2 0 0 0 12 7zm0 2a2 2 0 1 0-.001 3.999A2 2 0 0 0 12 9zm0 6a2 2 0 1 0-.001 3.999A2 2 0 0 0 12 15z"></path></svg>,
  chat: <svg viewBox="0 0 24 24" height="24" width="24" preserveAspectRatio="xMidYMid meet"><path fill="#aebac1" d="M19.005 3.175H4.674C3.642 3.175 3 3.789 3 4.821V21.02l3.544-3.514h12.461c1.033 0 2.064-1.06 2.064-2.093V4.821c-.001-1.032-1.032-1.646-2.064-1.646zm-4.989 9.869H7.041V11.1h6.975v1.944zm3-4H7.041V7.1h9.975v1.944z"></path></svg>,
  logout: <svg viewBox="0 0 24 24" height="24" width="24" preserveAspectRatio="xMidYMid meet"><path fill="#aebac1" d="M16 17v-3H9v-4h7V7l5 5-5 5M14 2a2 2 0 012 2v2h-2V4H5v16h9v-2h2v2a2 2 0 01-2 2H5a2 2 0 01-2-2V4a2 2 0 012-2h9z"></path></svg>,
  search: <svg viewBox="0 0 24 24" height="24" width="24" preserveAspectRatio="xMidYMid meet"><path fill="#aebac1" d="M15.009 13.805h-.636l-.22-.219a5.184 5.184 0 0 0 1.256-3.386 5.207 5.207 0 1 0-5.207 5.208 5.183 5.183 0 0 0 3.385-1.255l.221.22v.635l4.004 3.999 1.194-1.195-3.997-4.007zm-4.598 0a3.606 3.606 0 1 1 0-7.212 3.606 3.606 0 0 1 0 7.212z"></path></svg>,
  smile: <svg viewBox="0 0 24 24" height="24" width="24" preserveAspectRatio="xMidYMid meet"><path fill="#aebac1" d="M9.153 11.603c.795 0 1.439-.879 1.439-1.962s-.644-1.962-1.439-1.962-1.439.879-1.439 1.962.644 1.962 1.439 1.962zm-3.204 1.362c-.026-.307-.131 5.218 6.063 5.551 6.066-.25 6.066-5.551 6.066-5.551-6.078 1.416-12.129 0-12.129 0zm11.363 1.108s-.669 1.959-5.051 1.959c-3.505 0-5.388-1.164-5.607-1.959 0 0 5.912 1.055 10.658 0zM11.804 1.011C5.609 1.011.978 6.033.978 12.228s4.826 10.761 11.021 10.761S23.02 18.423 23.02 12.228c.001-6.195-5.021-11.217-11.216-11.217zM12 21.354c-5.273 0-9.381-3.886-9.381-9.159s3.942-9.548 9.215-9.548 9.548 4.275 9.548 9.548c-.001 5.272-4.109 9.159-9.382 9.159zm-.308-8.389c0-.001 0-.001 0 0zm3.155-1.362c.795 0 1.439-.879 1.439-1.962s-.644-1.962-1.439-1.962-1.439.879-1.439 1.962.644 1.962 1.439 1.962z"></path></svg>,
  attach: <svg viewBox="0 0 24 24" height="24" width="24" preserveAspectRatio="xMidYMid meet"><path fill="#aebac1" d="M1.816 15.556v.002c0 1.502.584 2.912 1.646 3.972s2.472 1.647 3.974 1.647a5.58 5.58 0 0 0 3.972-1.645l9.547-9.548c.769-.768 1.147-1.767 1.058-2.817-.079-.968-.548-1.927-1.319-2.698-1.594-1.592-4.068-1.711-5.517-.262l-7.916 7.915c-.881.881-.792 2.25.214 3.261.959.958 2.423 1.053 3.263.215l5.511-5.512c.28-.28.267-.722.053-.936l-.244-.244c-.191-.191-.567-.349-.957.04l-5.506 5.506c-.18.18-.635.127-.976-.214-.098-.097-.576-.613-.213-.973l7.915-7.917c.818-.817 2.267-.699 3.23.262.5.501.802 1.1.849 1.685.051.573-.156 1.111-.589 1.543l-9.547 9.549a3.97 3.97 0 0 1-2.829 1.171 3.975 3.975 0 0 1-2.83-1.173 3.973 3.973 0 0 1-1.172-2.828c0-1.071.415-2.076 1.172-2.83l7.209-7.211c.157-.157.264-.579.028-.814L11.5 4.36a.57.57 0 0 0-.834.018l-7.205 7.207a5.577 5.577 0 0 0-1.645 3.971z"></path></svg>,
  mic: <svg viewBox="0 0 24 24" height="24" width="24" preserveAspectRatio="xMidYMid meet"><path fill="#aebac1" d="M11.999 14.942c2.001 0 3.531-1.53 3.531-3.531V4.35c0-2.001-1.53-3.531-3.531-3.531S8.469 2.35 8.469 4.35v7.061c0 2.001 1.53 3.531 3.53 3.531zm6.238-3.53c0 3.531-2.942 6.002-6.237 6.002s-6.237-2.471-6.237-6.002H3.761c0 4.001 3.178 7.297 7.061 7.885v3.884h2.354v-3.884c3.884-.588 7.061-3.884 7.061-7.885h-2.002z"></path></svg>,
  send: <svg viewBox="0 0 24 24" height="24" width="24" preserveAspectRatio="xMidYMid meet"><path fill="#aebac1" d="M1.101 21.757L23.8 12.028 1.101 2.3l.011 7.912 13.623 1.816-13.623 1.817-.011 7.912z"></path></svg>,
  laptop: <svg viewBox="0 0 100 100" height="150" width="150"><path fill="#00a884" opacity="0.1" d="M10,80 L90,80 L90,90 L10,90 Z"></path><rect stroke="#aebac1" strokeWidth="2" fill="none" x="20" y="30" width="60" height="40" rx="4"></rect><path stroke="#aebac1" strokeWidth="2" fill="none" d="M10,70 L90,70 M15,80 L85,80 M40,80 L60,80"></path><path fill="#00a884" d="M45,45 Q50,40 55,55 T65,45" stroke="#00a884" strokeWidth="3" fill="none"></path><circle cx="65" cy="45" r="3" fill="#00a884"></circle><circle cx="45" cy="45" r="3" fill="#00a884"></circle></svg>
};

function App() {
  const [telefon, setTelefon] = useState('');
  const [girisYapildi, setGirisYapildi] = useState(false);
  const [sohbetler, setSohbetler] = useState([]);
  const [aktivSohbet, setAktivSohbet] = useState(null);
  const [mesajlar, setMesajlar] = useState([]);
  const [yeniMesaj, setYeniMesaj] = useState('');
  const [yeniSohbetTel, setYeniSohbetTel] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);
  const mesajSonuRef = useRef(null);

  // Giris yap
  const girisYap = async () => {
    if (!telefon) return;
    setYukleniyor(true);
    try {
      await axios.post(`${API}/kullanicilar`, { telefon, ad: telefon });
    } catch (e) { /* zaten varsa sorun yok */ }
    setGirisYapildi(true);
    setYukleniyor(false);
  };

  // Cikis yap
  const cikisYap = () => {
    setGirisYapildi(false);
    setTelefon('');
    setSohbetler([]);
    setAktivSohbet(null);
    setMesajlar([]);
  };

  // Sohbet listesini yukle
  useEffect(() => {
    if (!girisYapildi) return;
    const yukle = async () => {
      try {
        const { data } = await axios.get(`${API}/sohbetler/${telefon}`);
        setSohbetler(data);
      } catch (err) { console.error('Sohbetler yuklenemedi', err); }
    };
    yukle();
    const interval = setInterval(yukle, 3000); 
    return () => clearInterval(interval);
  }, [girisYapildi, telefon]);

  // Mesajlari yukle
  useEffect(() => {
    if (!aktivSohbet) return;
    const yukle = async () => {
      try {
        const { data } = await axios.get(`${API}/mesajlar/${aktivSohbet.sohbet_id}`);
        setMesajlar(data.reverse());
        // Okundu isaretle
        await axios.patch(`${API}/mesajlar/${aktivSohbet.sohbet_id}/okundu`,
          { okuyucu: telefon });
      } catch (err) { console.error('Mesajlar yuklenemedi', err); }
    };
    yukle();
    const interval = setInterval(yukle, 2000);
    return () => clearInterval(interval);
  }, [aktivSohbet, telefon]);

  // Mesaj gonder
  const mesajGonder = async (e) => {
    e.preventDefault();
    if (!yeniMesaj.trim() || !aktivSohbet) return;
    try {
      await axios.post(`${API}/mesajlar`, {
        gonderen: telefon,
        alici: aktivSohbet.karsi_telefon,
        icerik: yeniMesaj
      });
      setYeniMesaj('');
      
      // Update local state immediately for better UX
      setMesajlar(prev => [...prev, {
        _id: 'temp-' + Date.now(),
        icerik: yeniMesaj,
        gonderen: telefon,
        mesaj_zamani: new Date().toISOString()
      }]);
    } catch (err) { 
      console.error('Mesaj gonderilemedi', err);
      alert('Mesaj gonderilemedi: ' + (err.response?.data?.hata || err.message));
    }
  };

  // Yeni sohbet baslat
  const yeniSohbet = async (e) => {
    if (e) e.preventDefault();
    if (!yeniSohbetTel) return;
    const sohbet_id = [telefon, yeniSohbetTel].sort().join('_');
    setAktivSohbet({ sohbet_id, karsi_telefon: yeniSohbetTel, karsi_ad: yeniSohbetTel });
    setYeniSohbetTel('');
  };

  // Scroll to bottom
  useEffect(() => {
    mesajSonuRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mesajlar]);

  // Time formatter
  const formatTime = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (isNaN(date)) return '';
    return date.toLocaleTimeString('tr-TR', {hour:'2-digit',minute:'2-digit'});
  };

  if (!girisYapildi) {
    return (
      <div className="login-wrapper">
        <div className="login-header">
          <div className="login-logo">
            <svg viewBox="0 0 39 39" width="39" height="39"><path fill="#00a884" d="M10.7 32.8l.6.3c2.5 1.5 5.3 2.2 8.1 2.2 8.8 0 16-7.2 16-16s-7.2-16-16-16-16 7.2-16 16c0 2.8.7 5.6 2.2 8.1l.3.6-2.6 9.4 9.4-2.6zm8.8 6c-3 0-5.9-.8-8.5-2.3L2 39l2.5-8.9C3 27.5 2.2 24.6 2.2 21.6c0-10.8 8.8-19.6 19.6-19.6 10.8 0 19.6 8.8 19.6 19.6S30.4 38.8 19.5 38.8z"></path><path fill="#fff" d="M27.5 21.8c-.4-.2-2.4-1.2-2.8-1.3-.4-.1-.7-.2-.9.2-.3.5-1 1.3-1.3 1.6-.2.3-.5.3-.9.1-1.8-.9-3.4-2-4.8-3.9-.2-.3 0-.5.2-.7.2-.2.4-.5.6-.7.2-.2.3-.4.4-.7s.1-.5 0-.7c-.1-.2-.9-2.2-1.2-3-.3-.8-.7-.7-1-.7h-.8c-.3 0-.8.1-1.3.6-.4.5-1.7 1.7-1.7 4.1s1.7 4.8 2 5.1c.2.3 3.5 5.3 8.5 7.4 3.4 1.5 4.6 1.6 6.3 1.3 1.3-.2 4-1.6 4.6-3.2.5-1.5.5-2.8.4-3.1-.2-.2-.5-.3-.9-.5z"></path></svg>
            <span>WhatsApp Clone</span>
          </div>
        </div>
        <div className="login-box">
          <h1 className="login-title">Giriş Yap</h1>
          <p className="login-desc">Lütfen numaranızı girerek devam edin.</p>
          <input className="login-input" placeholder="Telefon numarası (örn: 5301112233)"
            value={telefon} onChange={e => setTelefon(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && girisYap()} 
            disabled={yukleniyor} autoFocus />
          <button className="login-btn" onClick={girisYap} disabled={yukleniyor}>
            {yukleniyor ? 'Giriş yapılıyor...' : 'Oturum Aç'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="app-main">
        {/* Sol Panel: Sohbet Listesi */}
        <div className="sidebar-panel">
          <div className="sidebar-header">
            <div className="header-avatar">
              <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${telefon}&backgroundColor=00a884`} alt="avatar" />
            </div>
            <div className="header-actions">
              <button className="icon-btn">{Icons.chat}</button>
              <button className="icon-btn">{Icons.menu}</button>
              <button className="icon-btn" onClick={cikisYap} title="Çıkış Yap">{Icons.logout}</button>
            </div>
          </div>
          
          <div className="search-bar-wrapper">
            <form className="search-box" onSubmit={yeniSohbet}>
              <button type="submit" className="search-icon">{Icons.search}</button>
              <input 
                placeholder="Arayın veya yeni sohbet başlatın"
                value={yeniSohbetTel} 
                onChange={e => setYeniSohbetTel(e.target.value)} 
              />
            </form>
          </div>

          <div className="filter-tabs">
            <button className="filter-tab active">Tümü</button>
            <button className="filter-tab">Okunmamış</button>
            <button className="filter-tab">Gruplar</button>
            <button className="filter-tab">Favoriler</button>
          </div>

          <div className="chat-list">
            {sohbetler.map(s => (
              <div key={s.sohbet_id}
                className={`chat-item ${aktivSohbet?.sohbet_id === s.sohbet_id ? 'active' : ''}`}
                onClick={() => setAktivSohbet(s)}>
                <div className="chat-avatar">
                   <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${s.karsi_telefon}&backgroundColor=b2bec3`} alt="avatar" />
                </div>
                <div className="chat-info-wrapper">
                  <div className="chat-info-top">
                    <span className="chat-name">{s.karsi_ad}</span>
                    <span className="chat-time">{formatTime(s.son_mesaj_zamani)}</span>
                  </div>
                  <div className="chat-info-bottom">
                    <span className="chat-last-message">{s.son_mesaj}</span>
                    {s.okunmamis_sayisi > 0 && <span className="chat-unread-badge">{s.okunmamis_sayisi}</span>}
                  </div>
                </div>
              </div>
            ))}
            {sohbetler.length === 0 && (
              <div className="no-chats-msg">Sohbet bulunamadı. Yeni sohbet başlatın.</div>
            )}
          </div>
        </div>

        {/* Sag Panel: Mesajlar veya Empty State */}
        <div className="chat-panel">
          {aktivSohbet ? (
            <>
              <div className="chat-header">
                <div className="header-avatar">
                   <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${aktivSohbet.karsi_telefon}&backgroundColor=b2bec3`} alt="avatar" />
                </div>
                <div className="chat-header-info">
                  <span className="chat-header-name">{aktivSohbet.karsi_ad}</span>
                  <span className="chat-header-status">çevrimiçi</span>
                </div>
                <div className="header-actions">
                  <button className="icon-btn">{Icons.search}</button>
                  <button className="icon-btn">{Icons.menu}</button>
                </div>
              </div>
              
              <div className="messages-container">
                <div className="messages-bg"></div>
                <div className="messages-list">
                  {mesajlar.map(m => {
                    const isSent = m.gonderen === telefon;
                    return (
                      <div key={m._id} className={`message-row ${isSent ? 'sent-row' : 'received-row'}`}>
                        <div className={`message-bubble ${isSent ? 'sent' : 'received'}`}>
                          <span className="message-content">{m.icerik}</span>
                          <span className="message-time">
                            {formatTime(m.mesaj_zamani)}
                            {isSent && <svg viewBox="0 0 16 15" width="16" height="15" className="read-ticks"><path fill="#53bdeb" d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z"></path></svg>}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={mesajSonuRef} />
                </div>
              </div>

              <div className="chat-input-area">
                <div className="input-actions">
                  <button className="icon-btn">{Icons.smile}</button>
                  <button className="icon-btn">{Icons.attach}</button>
                </div>
                <form className="input-form" onSubmit={mesajGonder}>
                  <input 
                    placeholder="Bir mesaj yazın"
                    value={yeniMesaj} 
                    onChange={e => setYeniMesaj(e.target.value)} 
                  />
                  <button type="submit" className={`icon-btn ${yeniMesaj.trim() ? 'send-btn' : ''}`}>
                    {yeniMesaj.trim() ? Icons.send : Icons.mic}
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="empty-state-panel">
              <div className="empty-state-content">
                <div className="empty-state-image">
                  <img src="https://static.whatsapp.net/rsrc.php/v3/y6/r/wa669aeJeom.png" alt="WhatsApp Windows" style={{maxWidth: '300px'}} />
                </div>
                <h1>Windows için WhatsApp'ı indirin</h1>
                <p>Sesli ve görüntülü arama, ekran paylaşımı ve daha fazlası gibi ek özelliklere erişin.</p>
                <button className="download-btn">İndir</button>
                <div className="empty-state-footer">
                   Uçtan uca şifrelenmiş
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
