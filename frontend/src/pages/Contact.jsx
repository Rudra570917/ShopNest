import React from 'react';
import '../styles/infoPages.css';

const Contact = () => {
  return (
    <div className="info-page-container">
      <div className="info-card">
        <h1 className="info-title">Contact Us</h1>
        <div className="info-content">
          <p>We're here to help! If you have any questions, concerns, or feedback, please reach out to us using the form below or via our support channels.</p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '40px', marginTop: '30px' }}>
            <div style={{ flex: '1', minWidth: '300px' }}>
              <h3>Customer Support</h3>
              <p><strong>Email:</strong>rudrabhavsar26@gmail.com</p>
              <p><strong>Phone:</strong>+91 9714522612 (Mon-Fri, 10 AM - 7 PM)</p>

              <h3 style={{ marginTop: '20px' }}>Corporate Office</h3>
              <p>ShopNest E-Commerce<br />
                Ahmedabad, Gujarat<br />
                India</p>
            </div>

            <div style={{ flex: '1', minWidth: '300px' }}>
              <form className="contact-form" onSubmit={(e) => { e.preventDefault(); alert('Message Sent Successfully!'); }}>
                <input type="text" placeholder="Full Name" required />
                <input type="email" placeholder="Email Address" required />
                <input type="text" placeholder="Subject" required />
                <textarea placeholder="Write your message here..." required></textarea>
                <button type="submit" className="contact-submit">Send Message</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
