'use client';
import { useEffect } from 'react';

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE', 'PRE', 'NOSCRIPT', 'SVG']);

function localizeString(text: string, en: boolean): string {
  if (en) {
    if (!/[۰-۹٠-٩]/.test(text)) return text;
    return text
      .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
      .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660));
  }
  if (!/[0-9]/.test(text)) return text;
  return text
    .split(/(\s+)/)
    .map((tok) => {
      if (!/[0-9]/.test(tok)) return tok;
      if (/[A-Za-z@_]/.test(tok) || /^https?:\/\//i.test(tok)) return tok;
      return tok.replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
    })
    .join('');
}

function shouldSkip(node: Node | null): boolean {
  let el: Element | null = node instanceof Element ? node : node?.parentElement || null;
  if (el && el.tagName === 'OPTION' && !el.hasAttribute('value')) return true;
  while (el) {
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.hasAttribute('data-latin-digits') || el.classList.contains('no-fa-digits')) return true;
    el = el.parentElement;
  }
  return false;
}

function processTextNode(node: Text, en: boolean) {
  if (!node.nodeValue || shouldSkip(node)) return;
  const next = localizeString(node.nodeValue, en);
  if (next !== node.nodeValue) node.nodeValue = next;
}

function walkTree(root: Node, en: boolean) {
  if (root.nodeType === Node.TEXT_NODE) {
    processTextNode(root as Text, en);
    return;
  }
  if (shouldSkip(root)) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let cur = walker.nextNode();
  while (cur) {
    processTextNode(cur as Text, en);
    cur = walker.nextNode();
  }
}

export default function DigitLocalizer({ en }: { en: boolean }) {
  useEffect(() => {
    if (typeof document === 'undefined' || !document.body) return;
    walkTree(document.body, en);
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'characterData' && m.target.nodeType === Node.TEXT_NODE) {
          processTextNode(m.target as Text, en);
        } else if (m.type === 'childList') {
          m.addedNodes.forEach((n) => walkTree(n, en));
        }
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, [en]);

  return null;
}
