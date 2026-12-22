"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, ExternalLink, X } from "lucide-react";

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  url: string;
  username: string;
  displayName: string;
}

export function ShareModal({
  open,
  onClose,
  url,
  username,
  displayName,
}: ShareModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open || !url) return;
    let active = true;
    QRCode.toDataURL(url, {
      width: 480,
      margin: 2,
      color: {
        dark: "#1D3C2E",
        light: "#FFFFFF",
      },
    })
      .then((data) => {
        if (active) setQrDataUrl(data);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [open, url]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const anchor = document.createElement("a");
    anchor.href = qrDataUrl;
    anchor.download = `linkleaf-${username}-qr.png`;
    anchor.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-[#E5DDD0] bg-[#FAF8F4] p-6 text-[#1D1B18] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 id="share-modal-title" className="font-serif text-xl font-semibold">
              Share {displayName}
            </h2>
            <p className="mt-0.5 font-mono text-xs text-[#6B6358]">
              @{username}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-[#6B6358] transition-colors hover:bg-[#EAE4D8] hover:text-[#1D1B18]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 flex justify-center rounded-2xl border border-[#E5DDD0] bg-white p-5">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt={`QR code for ${username}`}
              className="h-48 w-48 rounded-lg"
            />
          ) : (
            <div className="flex h-48 w-48 items-center justify-center text-xs text-[#6B6358]">
              Generating QR…
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#E5DDD0] bg-white p-1.5 pl-3">
          <span className="min-w-0 flex-1 truncate font-mono text-xs text-[#4B443B]">
            {url}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#1D3C2E] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#27513E]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleDownload}
            disabled={!qrDataUrl}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E5DDD0] bg-white px-3 py-2 text-xs font-medium text-[#1D1B18] transition-colors hover:bg-[#F0ECE2] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Save QR
          </button>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E5DDD0] bg-white px-3 py-2 text-xs font-medium text-[#1D1B18] transition-colors hover:bg-[#F0ECE2]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open page
          </a>
        </div>
      </div>
    </div>
  );
}
