import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";

const DEFAULT_OPPORTUNITIES = [
  {
    id: 1,
    sector: "Agri Finance",
    title: "Low-interest Crop Loan Camp",
    description: "Partner banks are offering low-interest seasonal credit for small farmers.",
    contact: "District Agri Office"
  },
  {
    id: 2,
    sector: "Agri Supply",
    title: "Certified Seed Distribution Week",
    description: "Verified seed suppliers are distributing region-specific high-yield seed varieties.",
    contact: "State Seed Corporation"
  },
  {
    id: 3,
    sector: "Market Linkage",
    title: "Farmer-Direct Buyer Meet",
    description: "Connect farmers directly with wholesale buyers to improve farm-gate prices.",
    contact: "Market Committee"
  }
];

const DEFAULT_INITIATIVES = [
  "Village soil-testing drive every Saturday",
  "Water-saving irrigation awareness campaign",
  "Farmer field school for pest scouting"
];

function PublicPortal() {
  const [activeSection, setActiveSection] = useState("study-content");
  const [tips, setTips] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [directSalesListings, setDirectSalesListings] = useState([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [buyerContact, setBuyerContact] = useState("");
  const [purchaseFeedback, setPurchaseFeedback] = useState("");

  useEffect(() => {
    const savedTips = JSON.parse(localStorage.getItem("expert_suggestions")) || [];
    setTips(Array.isArray(savedTips) ? savedTips.slice(0, 6) : []);

    const savedDiscussions = JSON.parse(localStorage.getItem("public_discussions")) || [];
    setDiscussions(Array.isArray(savedDiscussions) ? savedDiscussions : []);

    const savedListings = JSON.parse(localStorage.getItem("direct_crop_sales")) || [];
    setDirectSalesListings(Array.isArray(savedListings) ? savedListings : []);
  }, []);

  const postDiscussion = (e) => {
    e.preventDefault();

    if (!name.trim() || !message.trim()) {
      return;
    }

    const newPost = {
      id: Date.now(),
      name: name.trim(),
      message: message.trim(),
      createdAt: new Date().toLocaleString()
    };

    const updated = [newPost, ...discussions];
    setDiscussions(updated);
    localStorage.setItem("public_discussions", JSON.stringify(updated));

    setName("");
    setMessage("");
  };

  const buyCropListing = (listing) => {
    if (!buyerName.trim() || !buyerContact.trim()) {
      setPurchaseFeedback("Please enter your name and contact details to buy crops.");
      return;
    }

    const purchaseRecord = {
      id: Date.now(),
      listingId: listing.id,
      cropName: listing.cropName,
      quantity: listing.quantity,
      pricePerUnit: listing.pricePerUnit,
      seller: listing.seller,
      location: listing.location,
      buyerName: buyerName.trim(),
      buyerContact: buyerContact.trim(),
      purchasedAt: new Date().toLocaleString()
    };

    const existingOrders = JSON.parse(localStorage.getItem("public_crop_orders")) || [];
    const updatedOrders = [purchaseRecord, ...existingOrders];
    localStorage.setItem("public_crop_orders", JSON.stringify(updatedOrders));

    const updatedListings = directSalesListings.filter((item) => item.id !== listing.id);
    setDirectSalesListings(updatedListings);
    localStorage.setItem("direct_crop_sales", JSON.stringify(updatedListings));

    setPurchaseFeedback(
      `Purchase request sent for ${listing.cropName}. Farmer ${listing.seller} can now connect with you directly.`
    );
  };

  return (
    <div className="dashboard-layout">
      <Sidebar
        role="Public"
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        countByKey={{
          "study-content": tips.length,
          "buy-crops": directSalesListings.length,
          "post-queries": discussions.length
        }}
      />

      <div className="dashboard-content fade-section">
        <div className="hero-banner">
          <img
            src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&q=80"
            alt="Farming awareness"
          />
          <div className="hero-text">
            <h2>Public Farming Awareness Portal</h2>
            <p>Learn, discuss, and support farmers through community-driven initiatives.</p>
          </div>
        </div>

        {activeSection === "study-content" && (
          <>
            <h2>Educational Content</h2>
            <div className="report-grid">
              {(tips.length > 0
                ? tips
                : [{ id: "fallback", title: "Awareness content will appear here", suggestion: "Experts can publish educational tips for public learning.", expert: "FarmConnect" }]
              ).map((tip) => (
                <div key={tip.id} className="report-card">
                  <h4>{tip.title}</h4>
                  <p>{tip.suggestion}</p>
                  <small>By: {tip.expert}</small>
                </div>
              ))}
            </div>

            <h2>Opportunities Across Sectors</h2>
            <div className="report-grid">
              {DEFAULT_OPPORTUNITIES.map((item) => (
                <div key={item.id} className="report-card">
                  <h4>{item.title}</h4>
                  <p><strong>Sector:</strong> {item.sector}</p>
                  <p>{item.description}</p>
                  <small>Contact: {item.contact}</small>
                </div>
              ))}
            </div>

            <h2>New in FarmConnect: Direct Crop Selling</h2>
            <div className="report-card">
              <div className="report-detail-row">
                <span>Direct Farmer-to-Buyer Sales</span>
                <strong>Enabled</strong>
              </div>
              <p>
                Farmers can now list crops directly and sell to buyers without middle vendors,
                helping them get better prices and keep more profit.
              </p>
            </div>

            <h2>Farming Initiatives</h2>
            <div className="report-card">
              {DEFAULT_INITIATIVES.map((initiative) => (
                <div key={initiative} className="report-detail-row">
                  <span>{initiative}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {activeSection === "buy-crops" && (
          <>
            <h2>Buy Crops Directly from Farmers</h2>
            <div className="report-card public-buy-card">
              <p className="public-buy-note">
                Enter your details once, then click Buy Now on any available crop listing.
              </p>

              <div className="public-buy-form-row">
                <input
                  type="text"
                  placeholder="Your name"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Phone or email"
                  value={buyerContact}
                  onChange={(e) => setBuyerContact(e.target.value)}
                />
              </div>

              {purchaseFeedback && <p className="query-feedback-text">{purchaseFeedback}</p>}
            </div>

            {directSalesListings.length === 0 && (
              <div className="notification-card">No direct crop listings available right now.</div>
            )}

            <div className="report-grid">
              {directSalesListings.map((listing) => (
                <div key={listing.id} className="report-card direct-sale-card">
                  <h4>{listing.cropName}</h4>
                  <div className="report-detail-row">
                    <span>Quantity</span>
                    <strong>{listing.quantity}</strong>
                  </div>
                  <div className="report-detail-row">
                    <span>Price</span>
                    <strong>{listing.pricePerUnit}</strong>
                  </div>
                  <div className="report-detail-row">
                    <span>Location</span>
                    <strong>{listing.location}</strong>
                  </div>
                  <div className="report-detail-row">
                    <span>Farmer</span>
                    <strong>{listing.seller}</strong>
                  </div>

                  <p className="direct-sale-notes">{listing.notes}</p>
                  <button
                    type="button"
                    className="btn-secondary public-buy-btn"
                    onClick={() => buyCropListing(listing)}
                  >
                    Buy Now
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {activeSection === "post-queries" && (
          <>
            <h2>Post Public Queries</h2>
            <form onSubmit={postDiscussion} className="query-form advanced-form">
              <input
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <textarea
                placeholder="Share your farming question, thought, or support message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
              <button type="submit">Post Discussion</button>
            </form>

            {discussions.length === 0 && (
              <div className="notification-card">No public discussions yet. Start the first one.</div>
            )}

            {discussions.map((post) => (
              <div key={post.id} className="query-card advanced-card">
                <div className="query-header">
                  <strong>{post.name}</strong>
                  <small>{post.createdAt}</small>
                </div>
                <p>{post.message}</p>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

export default PublicPortal;
