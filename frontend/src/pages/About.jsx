import React from 'react';
import '../styles/infoPages.css';

const About = () => {
  return (
    <div className="info-page-container">
      <div className="info-card">
        <h1 className="info-title">About ShopNest</h1>
        <div className="info-content">
          <p>Welcome to <strong>ShopNest</strong>, your number one source for all things electronics, fashion, and lifestyle. We're dedicated to giving you the very best products, with a focus on dependability, customer service, and uniqueness.</p>
          
          <h2>Our Story</h2>
          <p>Founded in 2026, ShopNest has come a long way from its beginnings. When we first started out, our passion for bringing quality goods directly to consumers drove us to do intense research, quit our day jobs, and turn hard work and inspiration into to a booming online store. We now serve customers all over the world, and are thrilled to be a part of the fair trade wing of the e-commerce industry.</p>
          
          <h2>Our Mission</h2>
          <p>To provide a seamless, secure, and delightful shopping experience where customers can find everything they need at unbeatable prices. We believe that online shopping should be accessible, easy, and enjoyable.</p>
          
          <h2>Why Choose Us?</h2>
          <ul>
            <li><strong>Wide Selection:</strong> Thousands of curated products across top categories.</li>
            <li><strong>Secure Payments:</strong> Industry-standard encryption to keep your data safe.</li>
            <li><strong>Fast Delivery:</strong> Reliable logistics partners to get your items to you quickly.</li>
            <li><strong>24/7 Support:</strong> Our dedicated team is always here to help you.</li>
          </ul>

          <p style={{ marginTop: '20px' }}>We hope you enjoy our products as much as we enjoy offering them to you. If you have any questions or comments, please don't hesitate to contact us.</p>
        </div>
      </div>
    </div>
  );
};

export default About;
