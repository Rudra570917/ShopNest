import React, { useState } from 'react';
import '../styles/infoPages.css';

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: "How do I place an order?",
      a: "To place an order, simply browse our products, add the desired items to your cart, and proceed to checkout. You will need to be logged in to complete your purchase."
    },
    {
      q: "What payment methods do you accept?",
      a: "We accept all major credit and debit cards, net banking, and popular digital wallets."
    },
    {
      q: "How can I track my order?",
      a: "Once your order is shipped, you will receive a tracking link via email and SMS. You can also track your order status in the 'My Orders' section of your profile."
    },
    {
      q: "What is your return policy?",
      a: "We offer a free 7-day return policy for most items. The product must be unused and in its original packaging. Please check our detailed Return Policy page for specific categories."
    },
    {
      q: "How do I cancel my order?",
      a: "You can cancel your order before it has been shipped by navigating to 'My Orders' and clicking the 'Cancel' button next to the order."
    }
  ];

  return (
    <div className="info-page-container">
      <div className="info-card">
        <h1 className="info-title">Frequently Asked Questions</h1>
        <div className="info-content">
          <p>Find answers to our most common questions below. If you can't find what you're looking for, feel free to contact us.</p>
          
          <div style={{ marginTop: '30px' }}>
            {faqs.map((faq, index) => (
              <div className="faq-item" key={index}>
                <div 
                  className="faq-question"
                  onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
                >
                  <span>{faq.q}</span>
                  <span>{openIndex === index ? '−' : '+'}</span>
                </div>
                {openIndex === index && (
                  <div className="faq-answer">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
