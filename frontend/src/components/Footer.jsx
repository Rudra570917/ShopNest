import React from 'react';
import { Link } from 'react-router-dom';
import { FaGoogle, FaLinkedin, FaGithub, FaTwitter } from 'react-icons/fa';
import '../styles/footer.css';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-content">
                <div className="footer-col">
                    <h3>About</h3>
                    <ul>
                        <li><Link to="/about">About Us</Link></li>
                        <li><Link to="/contact">Contact Us</Link></li>
                        <li><Link to="/about">Careers</Link></li>
                        <li><Link to="/about">Press</Link></li>
                    </ul>
                </div>
                <div className="footer-col">
                    <h3>Help</h3>
                    <ul>
                        <li><Link to="/contact">Payments</Link></li>
                        <li><Link to="/contact">Shipping</Link></li>
                        <li><Link to="/faq">FAQ</Link></li>
                        <li><Link to="/return-policy">Return Policy</Link></li>
                    </ul>
                </div>
                <div className="footer-col">
                    <h3>Policy</h3>
                    <ul>
                        <li><Link to="/terms">Terms of Service</Link></li>
                        <li><Link to="/privacy">Privacy Policy</Link></li>
                        <li><Link to="/disclaimer">Disclaimer</Link></li>
                        <li><Link to="/contact">Security</Link></li>
                    </ul>
                </div>
                <div className="footer-col">
                    <h3>Social</h3>
                    <ul>
                        <li><a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
                        <li><a href="https://github.com/Rudra570917" target="_blank" rel="noopener noreferrer">GitHub</a></li>
                        <li><a href="https://google.com" target="_blank" rel="noopener noreferrer">Google</a></li>
                        <li><a href="https://twitter.com" target="_blank" rel="noopener noreferrer">Twitter</a></li>
                    </ul>
                </div>
            </div>

            <div className="footer-bottom">
                <p>&copy; 2026 ShopNest E-Commerce Ltd. All rights reserved.</p>
                <div className="footer-socials">
                    <a href="https://google.com" target="_blank" rel="noopener noreferrer" className="social-link">
                        <FaGoogle />
                    </a>
                    <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-link">
                        <FaLinkedin />
                    </a>
                    <a href="https://github.com/Rudra570917" target="_blank" rel="noopener noreferrer" className="social-link">
                        <FaGithub />
                    </a>
                </div>
            </div>
        </footer>
    )
}

export default Footer;