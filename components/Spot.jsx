"use client";
import Link from "next/link";

export default function Spot({ href, className = "", children }) {
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", e.clientX - r.left + "px");
    e.currentTarget.style.setProperty("--y", e.clientY - r.top + "px");
  };
  const Tag = href ? Link : "div";
  return <Tag href={href} onMouseMove={move} className={`spot card ${className}`}>{children}</Tag>;
}
