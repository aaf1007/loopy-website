"use client";

import { useEffect } from "react";

// Marks <html data-os="mac|windows|linux"> so the download page can flag the visitor's system.
export function OsDetect() {
  useEffect(() => {
    const ua = navigator.userAgent;
    const os = /Windows/i.test(ua) ? "windows" : /Mac/i.test(ua) && !/iPhone|iPad/i.test(ua) ? "mac" : /Linux|X11/i.test(ua) && !/Android/i.test(ua) ? "linux" : null;
    if (os) document.documentElement.dataset.os = os;
    return () => {
      delete document.documentElement.dataset.os;
    };
  }, []);
  return null;
}
