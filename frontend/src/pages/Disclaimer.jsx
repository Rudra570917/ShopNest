import React from 'react';
import '../styles/infoPages.css';

const Disclaimer = () => {
  return (
    <div className="info-page-container">
      <div className="info-card">
        <h1 className="info-title">Disclaimer</h1>
        <div className="info-content">
          <p>The information provided by ShopNest on our website is for general informational purposes only. All information on the site is provided in good faith, however we make no representation or warranty of any kind, express or implied, regarding the accuracy, adequacy, validity, reliability, availability, or completeness of any information on the site.</p>
          
          <h2>External Links Disclaimer</h2>
          <p>The Site may contain (or you may be sent through the Site) links to other websites or content belonging to or originating from third parties. Such external links are not investigated, monitored, or checked for accuracy, adequacy, validity, reliability, availability or completeness by us.</p>
          
          <h2>Professional Disclaimer</h2>
          <p>The Site cannot and does not contain professional advice. The information is provided for general informational and educational purposes only and is not a substitute for professional advice. Accordingly, before taking any actions based upon such information, we encourage you to consult with the appropriate professionals.</p>
        </div>
      </div>
    </div>
  );
};

export default Disclaimer;
