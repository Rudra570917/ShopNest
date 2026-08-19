import React from 'react';
import '../styles/infoPages.css';

const ReturnPolicy = () => {
  return (
    <div className="info-page-container">
      <div className="info-card">
        <h1 className="info-title">Return & Refund Policy</h1>
        <div className="info-content">
          <p>We want you to be completely satisfied with your purchase from ShopNest. If you are not entirely happy, we're here to help.</p>
          
          <h2>7-Day Returns</h2>
          <p>You have 7 calendar days to return an item from the date you received it. To be eligible for a return, your item must be unused, in the same condition that you received it, and in the original packaging. Your item needs to have the receipt or proof of purchase.</p>
          
          <h2>Refunds</h2>
          <p>Once we receive your item, we will inspect it and notify you that we have received your returned item. We will immediately notify you on the status of your refund after inspecting the item. If your return is approved, we will initiate a refund to your original method of payment.</p>
          
          <h2>Shipping Costs</h2>
          <p>You will be responsible for paying for your own shipping costs for returning your item unless the return is due to an error on our part (e.g. incorrect or defective item). Shipping costs are non-refundable.</p>
          
          <h2>Non-Returnable Items</h2>
          <ul>
            <li>Perishable goods (e.g. food, flowers)</li>
            <li>Intimate or sanitary goods</li>
            <li>Hazardous materials, or flammable liquids or gases</li>
            <li>Customized or personalized products</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ReturnPolicy;
