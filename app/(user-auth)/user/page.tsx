"use client";
import { useSession } from "next-auth/react";
import React from "react";

function UserProfile() {
  const { data: session } = useSession();
  const user = session?.user;
  if (!user) return null;

  return (
    <section
      style={{
        maxWidth: 520,
        margin: "24px auto",
        padding: 24,
        border: "2px solid rgba(45, 212, 191, 0.3)",
        borderRadius: 12,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        backdropFilter: "blur(20px)",
        boxShadow: "0 4px 24px rgba(45, 212, 191, 0.1)",
      }}
    >
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        {user.image && (
          <img
            src={user.image}
            alt="Profile"
            width={72}
            height={72}
            style={{ borderRadius: "50%", objectFit: "cover", border: "3px solid #2dd4bf" }}
          />
        )}
        <div>
          <h2 style={{ margin: 0, color: "#2dd4bf" }}>{user.name ?? "Unknown user"}</h2>
          <p style={{ margin: "4px 0 0", color: "#94a3b8" }}>{user.email ?? "No email"}</p>
          <p style={{ margin: "4px 0 0", color: "#94a3b8" }}>{(user as any).id ?? "No id"}</p>
        </div>
      </div>
    </section>
  );
}

export default function Pages() {
  return <UserProfile />;
}