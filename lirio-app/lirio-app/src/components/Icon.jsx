import React from 'react';

const Icon = ({ name, size = 20, ...props }) => {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", ...props };
  switch (name) {
    case "search": return <svg {...common}><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>;
    case "heart": return <svg {...common}><path d="M12 20.5c-.3 0-.6-.1-.8-.3C8 17.8 3 13.8 3 9.2 3 6.3 5.2 4 8 4c1.7 0 3.2.8 4 2.1C12.8 4.8 14.3 4 16 4c2.8 0 5 2.3 5 5.2 0 4.6-5 8.6-8.2 11C12.6 20.4 12.3 20.5 12 20.5z"/></svg>;
    case "heart-filled": return <svg {...common} fill="currentColor" stroke="none"><path d="M12 20.5c-.3 0-.6-.1-.8-.3C8 17.8 3 13.8 3 9.2 3 6.3 5.2 4 8 4c1.7 0 3.2.8 4 2.1C12.8 4.8 14.3 4 16 4c2.8 0 5 2.3 5 5.2 0 4.6-5 8.6-8.2 11C12.6 20.4 12.3 20.5 12 20.5z"/></svg>;
    case "bag": return <svg {...common}><path d="M6 8h12l1 13H5L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>;
    case "user": return <svg {...common}><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20c1.5-4 5-5.5 7.5-5.5s6 1.5 7.5 5.5"/></svg>;
    case "menu": return <svg {...common}><path d="M4 7h16M4 12h16M4 17h16"/></svg>;
    case "close": return <svg {...common}><path d="M6 6l12 12M18 6L6 18"/></svg>;
    case "chevron-down": return <svg {...common}><path d="M6 9l6 6 6-6"/></svg>;
    case "chevron-right": return <svg {...common}><path d="M9 6l6 6-6 6"/></svg>;
    case "chevron-left": return <svg {...common}><path d="M15 6l-6 6 6 6"/></svg>;
    case "plus": return <svg {...common}><path d="M12 5v14M5 12h14"/></svg>;
    case "minus": return <svg {...common}><path d="M5 12h14"/></svg>;
    case "trash": return <svg {...common}><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-9 0 1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13"/></svg>;
    case "star": return <svg {...common} fill={props.filled ? "currentColor" : "none"}><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.1 6.5L12 17.3 6.2 20.5l1.1-6.5L2.5 9.4l6.6-.9L12 2.5z"/></svg>;
    case "shield": return <svg {...common}><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>;
    case "truck": return <svg {...common}><path d="M3 7h11v9H3z"/><path d="M14 11h4l3 3v2h-7z"/><circle cx="7" cy="18" r="1.5"/><circle cx="17" cy="18" r="1.5"/></svg>;
    case "whatsapp": return <svg {...common} fill="currentColor" stroke="none" viewBox="0 0 24 24"><path d="M17.5 14.4c-.3-.1-1.6-.8-1.9-.9-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1-1.4-.6-2.4-1.4-3.3-2.8-.1-.2-.1-.4.1-.6.2-.2.5-.5.6-.7.1-.2.1-.4 0-.6-.1-.2-.7-1.7-.9-2.3-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.2-.9.9-.9 2.2 0 1.3 1 2.6 1.1 2.7.1.2 1.6 2.5 4 3.5 2 .8 2.4.7 2.8.6.4-.1 1.3-.5 1.5-1 .2-.5.2-.9.1-1-.1-.1-.2-.2-.5-.3z"/><path d="M12 2C6.5 2 2 6.5 2 12c0 1.9.5 3.7 1.5 5.2L2 22l4.9-1.3c1.4.8 3.1 1.3 4.9 1.3h.1c5.5 0 10-4.5 10-10S17.6 2 12 2zm0 18.3h-.1c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3.3.9.9-3.2-.2-.3C3.7 14.9 3.3 13.5 3.3 12 3.3 7.2 7.2 3.3 12 3.3s8.7 3.9 8.7 8.7-3.9 8.3-8.7 8.3z"/></svg>;
    case "filter": return <svg {...common}><path d="M4 6h16M7 12h10M10 18h4"/></svg>;
    case "check": return <svg {...common}><path d="M5 13l4 4L19 7"/></svg>;
    case "package": return <svg {...common}><path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>;
    case "credit-card": return <svg {...common}><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>;
    case "map-pin": return <svg {...common}><path d="M12 21s7-6.5 7-11a7 7 0 1 0-14 0c0 4.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>;
    case "award": return <svg {...common}><circle cx="12" cy="8" r="5"/><path d="M9 12.5L7.5 21 12 18l4.5 3-1.5-8.5"/></svg>;
    case "dashboard": return <svg {...common}><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="5" rx="1"/><rect x="13" y="12" width="8" height="9" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/></svg>;
    case "orders": return <svg {...common}><path d="M5 4h14v16l-3-2-2 2-2-2-2 2-2-2-3 2V4z"/><path d="M8 8h8M8 12h8"/></svg>;
    case "box": return <svg {...common}><path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8M3 8l9 5 9-5"/></svg>;
    case "users": return <svg {...common}><circle cx="9" cy="8" r="3"/><path d="M3 20c.8-3.2 3-5 6-5s5.2 1.8 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 13.3c2.2.3 3.5 1.7 4 4.7"/></svg>;
    case "tag": return <svg {...common}><path d="M3 11l8-8h6v6l-8 8-6-6z"/><circle cx="15" cy="6" r="1"/></svg>;
    case "message": return <svg {...common}><path d="M4 5h16v11H8l-4 4V5z"/></svg>;
    case "logout": return <svg {...common}><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 17l-5-5 5-5"/><path d="M5 12h11"/></svg>;
    case "edit": return <svg {...common}><path d="M16.5 3.5l4 4L8 20H4v-4L16.5 3.5z"/></svg>;
    case "eye": return <svg {...common}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>;
    case "image": return <svg {...common}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>;
    case "instagram": return <svg {...common}><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor"/></svg>;
    case "facebook": return <svg {...common}><path d="M15 4h-2a4 4 0 0 0-4 4v2H7v3h2v7h3v-7h2.5l.5-3H12V8a1 1 0 0 1 1-1h2V4z"/></svg>;
    case "lirio": return (
      <svg {...common} fill="currentColor" stroke="none" viewBox="0 0 48 48">
        <path d="M24 6c-2 7-9 9-12 16 3 3 8 4 12 1 4 3 9 2 12-1-3-7-10-9-12-16z"/>
        <path d="M24 22v18" stroke="currentColor" strokeWidth="1.5" fill="none"/>
        <path d="M24 22c-3-2-7-2-9 0 2 2 6 3 9 1" />
        <path d="M24 22c3-2 7-2 9 0-2 2-6 3-9 1" />
      </svg>
    );
    case "petal": return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="1" viewBox="0 0 48 48">
        <path d="M24 6c-3 8-12 11-14 18 3 4 11 5 14 1 3 4 11 3 14-1-2-7-11-10-14-18z"/>
      </svg>
    );
    default: return null;
  }
};

export default Icon;
