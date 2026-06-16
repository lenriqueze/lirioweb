import React from 'react';
import Icon from '../../components/Icon';
import { FadeIn } from '../../lib/helpers';
import { useStore } from '../../context/StoreContext';

export default function AdminReviewsPage() {
  const store = useStore();
  return (
    <div>
      <FadeIn style={{ marginBottom: 28 }}>
        <span className="eyebrow">Panel de administración</span>
        <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", marginTop: 8 }}>Reseñas pendientes</h1>
      </FadeIn>
      {store.pendingReviews.length === 0 ? (
        <FadeIn><p style={{ color: "var(--text-soft)" }}>No hay reseñas pendientes de moderación.</p></FadeIn>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {store.pendingReviews.map(r => (
            <FadeIn key={r.id} style={{ border: "1px solid var(--line)", borderRadius: "var(--radius-md)", padding: 20, display: "flex", gap: 16, flexWrap: "wrap" }}>
              {r.photo && <img src={r.photo} alt="" style={{ width: 70, height: 70, objectFit: "cover", borderRadius: "var(--radius-sm)" }} />}
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, flexWrap: "wrap", gap: 6 }}>
                  <strong style={{ fontSize: 14 }}>{r.author}</strong>
                  <span style={{ fontSize: 12, color: "var(--text-soft)" }}>{r.productName} · {r.date}</span>
                </div>
                <div style={{ display: "flex", gap: 2, color: "var(--brand)", marginBottom: 8 }}>
                  {[1, 2, 3, 4, 5].map(n => <Icon key={n} name="star" size={13} filled={n <= r.rating} />)}
                </div>
                <p style={{ fontSize: 13, color: "var(--text-soft)" }}>{r.text}</p>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                <button className="btn btn-primary btn-sm" onClick={() => store.moderateReview(r.id, "approve")}>Aprobar</button>
                <button className="btn btn-outline btn-sm" onClick={() => store.moderateReview(r.id, "reject")}>Rechazar</button>
              </div>
            </FadeIn>
          ))}
        </div>
      )}
    </div>
  );
}
