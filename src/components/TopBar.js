import React from "react";

const TopBar = () => {
  const styles = {
    topbar: {
      backgroundColor: "#D4AF37",
      color: "#1e293b",
      display: "flex",
      justifyContent: "flex-end",
      alignItems: "center",
      height: "30px",
      padding: "0 40px",
      fontSize: "14px",
      fontWeight: "500",
      position: "sticky",
      top: 0,
      left: 0,
      width: "100%",
      zIndex: 1000,
      boxSizing: "border-box",
      gap: "20px",
    },
    link: {
      color: "#1e293b",
      textDecoration: "none",
      fontWeight: 600,
      whiteSpace: "nowrap",
    },
  };

  return (
    <div style={styles.topbar}>
      <a href="tel:0423534162324" style={styles.link}>
        Phone: 042 353416 23 24
      </a>
      <a href="mailto:btlbilling@gmail.com" style={styles.link}>
        Email: btlbilling@gmail.com
      </a>
    </div>
  );
};

export default TopBar;
