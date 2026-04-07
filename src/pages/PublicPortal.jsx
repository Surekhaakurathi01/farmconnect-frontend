import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import {
  createCropPurchaseRequest,
  createPublicDiscussion,
  fetchPublicPortalData,
  getTipsWithFallback,
} from "../services/publicPortalService";

function PublicPortal() {
  const [activeSection, setActiveSection] = useState("study-content");
  const [tips, setTips] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [initiatives, setInitiatives] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [directSalesListings, setDirectSalesListings] = useState([]);
  const [experts, setExperts] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [buyerContact, setBuyerContact] = useState("");
  const [purchaseFeedback, setPurchaseFeedback] = useState("");
  const [discussionFeedback, setDiscussionFeedback] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmittingDiscussion, setIsSubmittingDiscussion] = useState(false);
  const [buyingListingId, setBuyingListingId] = useState(null);
  const [loadError, setLoadError] = useState("");

  const loadPortalData = async () => {
    setIsLoading(true);
    setLoadError("");

    try {
      const portalData = await fetchPublicPortalData();
      setTips(Array.isArray(portalData.tips) ? portalData.tips : []);
      setOpportunities(Array.isArray(portalData.opportunities) ? portalData.opportunities : []);
      setInitiatives(Array.isArray(portalData.initiatives) ? portalData.initiatives : []);
      setDiscussions(Array.isArray(portalData.discussions) ? portalData.discussions : []);
      setDirectSalesListings(Array.isArray(portalData.directSalesListings) ? portalData.directSalesListings : []);
      setExperts(Array.isArray(portalData.experts) ? portalData.experts : []);
      setFarmers(Array.isArray(portalData.farmers) ? portalData.farmers : []);
    } catch (error) {
      setLoadError(
        error?.response?.data?.message ||
        error?.message ||
        "Could not load public portal content right now. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPortalData();
  }, []);

  const postDiscussion = async (e) => {
    e.preventDefault();
    setDiscussionFeedback("");

    if (!name.trim() || !message.trim()) {
      return;
    }

    setIsSubmittingDiscussion(true);
    try {
      const newPost = await createPublicDiscussion({ name, message });
      setDiscussions((previousItems) => [newPost, ...previousItems]);
      setName("");
      setMessage("");
    } catch (error) {
      setDiscussionFeedback(
        error?.response?.data?.message ||
        error?.message ||
        "Could not post your discussion right now."
      );
    } finally {
      setIsSubmittingDiscussion(false);
    }
  };

  const buyCropListing = async (listing) => {
    if (!buyerName.trim() || !buyerContact.trim()) {
      setPurchaseFeedback("Please enter your name and contact details to buy crops.");
      return;
    }

    setBuyingListingId(listing.id);
    setPurchaseFeedback("");

    try {
      const result = await createCropPurchaseRequest({
        listing,
        buyerName,
        buyerContact,
        currentListings: directSalesListings,
      });
      setDirectSalesListings(result.updatedListings);
      setPurchaseFeedback(result.message);
    } catch (error) {
      setPurchaseFeedback(
        error?.response?.data?.message ||
        error?.message ||
        "Could not process purchase request right now."
      );
    } finally {
      setBuyingListingId(null);
    }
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
            {isLoading && <div className="notification-card">Loading educational content...</div>}
            {loadError && !isLoading && (
              <div className="notification-card">
                <p>{loadError}</p>
                <button type="button" className="btn-secondary" onClick={loadPortalData}>
                  Retry
                </button>
              </div>
            )}
            <div className="report-grid">
              {getTipsWithFallback(tips).map((tip) => (
                <div key={tip.id} className="report-card">
                  <h4>{tip.title}</h4>
                  <p>{tip.suggestion}</p>
                  <small>By: {tip.expert}</small>
                </div>
              ))}
            </div>

            <h2>Opportunities Across Sectors</h2>
            <div className="report-grid">
              {opportunities.map((item) => (
                <div key={item.id} className="report-card">
                  <h4>{item.title}</h4>
                  <p><strong>Sector:</strong> {item.sector}</p>
                  <p>{item.description}</p>
                  <small>Contact: {item.contact}</small>
                </div>
              ))}
            </div>

            <h2>Available Experts</h2>
            {experts.length === 0 ? (
              <div className="notification-card">No experts listed currently.</div>
            ) : (
              <div className="report-grid">
                {experts.map((expert) => (
                  <div key={expert.id || expert.email} className="report-card">
                    <h4>{expert.fullName || expert.name || "Expert"}</h4>
                    <p>{expert.specialization || "Agriculture Expert"}</p>
                    <small>{expert.email || "No email available"}</small>
                  </div>
                ))}
              </div>
            )}

            <h2>Registered Farmers</h2>
            {farmers.length === 0 ? (
              <div className="notification-card">No farmers listed currently.</div>
            ) : (
              <div className="report-grid">
                {farmers.map((farmer) => (
                  <div key={farmer.id || farmer.email} className="report-card">
                    <h4>{farmer.fullName || farmer.name || "Farmer"}</h4>
                    <p>{farmer.location || "Location not available"}</p>
                    <small>{farmer.email || "No email available"}</small>
                  </div>
                ))}
              </div>
            )}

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
              {initiatives.map((initiative) => (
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
                    disabled={buyingListingId === listing.id}
                    onClick={() => buyCropListing(listing)}
                  >
                    {buyingListingId === listing.id ? "Processing..." : "Buy Now"}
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
              <button type="submit" disabled={isSubmittingDiscussion}>
                {isSubmittingDiscussion ? "Posting..." : "Post Discussion"}
              </button>
            </form>
            {discussionFeedback && <p className="query-feedback-text">{discussionFeedback}</p>}
            {isSubmittingDiscussion && (
              <div className="notification-card">Posting your discussion...</div>
            )}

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
