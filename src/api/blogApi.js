import axios from 'axios';
import dbSeed from '../../db.json';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const STORAGE_KEY = 'inkpulse_blogs_fallback_v1';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 1800,
  headers: {
    'Content-Type': 'application/json',
  },
});

let simulateFailure = false;
let lastTransport = 'json-server';

export function setSimulateFailure(enabled) {
  simulateFailure = enabled;
}

export function getSimulateFailure() {
  return simulateFailure;
}

export function getTransportMode() {
  return lastTransport;
}

function delay(ms = 320) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readLocalBlogs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage parse failure
  }
  const initial = dbSeed.blogs || [];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

function writeLocalBlogs(blogs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(blogs));
}

function isLocalhostHost() {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

function shouldThrowSimulated() {
  if (simulateFailure) {
    const err = new Error('Simulated REST API failure (503 Service Unavailable)');
    err.isSimulated = true;
    throw err;
  }
}

export async function fetchBlogs(keyword = '') {
  shouldThrowSimulated();

  if (isLocalhostHost()) {
    try {
      const params = keyword.trim() ? { q: keyword.trim() } : {};
      const res = await client.get('/blogs', { params });
      lastTransport = 'json-server';
      return res.data;
    } catch {
      // Fall back to local mirror when local JSON Server is not running
    }
  }

  await delay(300);
  lastTransport = 'local-mirror';
  const list = readLocalBlogs();
  const q = keyword.trim().toLowerCase();
  if (!q) return list;
  return list.filter((b) =>
    `${b.title} ${b.summary} ${b.content} ${b.author} ${b.category}`
      .toLowerCase()
      .includes(q)
  );
}

export async function createBlog(blogPayload) {
  shouldThrowSimulated();

  const newBlog = {
    ...blogPayload,
    id: `blog-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (isLocalhostHost()) {
    try {
      const res = await client.post('/blogs', newBlog);
      lastTransport = 'json-server';
      return res.data;
    } catch {
      // Fallback
    }
  }

  await delay(280);
  lastTransport = 'local-mirror';
  const current = readLocalBlogs();
  const next = [newBlog, ...current];
  writeLocalBlogs(next);
  return newBlog;
}

export async function updateBlog(id, blogPayload) {
  shouldThrowSimulated();

  const updated = {
    ...blogPayload,
    id,
    updatedAt: new Date().toISOString(),
  };

  if (isLocalhostHost()) {
    try {
      const res = await client.put(`/blogs/${id}`, updated);
      lastTransport = 'json-server';
      return res.data;
    } catch {
      // Fallback
    }
  }

  await delay(260);
  lastTransport = 'local-mirror';
  const current = readLocalBlogs();
  const next = current.map((b) => (b.id === id ? { ...b, ...updated } : b));
  writeLocalBlogs(next);
  return next.find((b) => b.id === id) || updated;
}

export async function deleteBlog(id) {
  shouldThrowSimulated();

  if (isLocalhostHost()) {
    try {
      await client.delete(`/blogs/${id}`);
      lastTransport = 'json-server';
      return id;
    } catch {
      // Fallback
    }
  }

  await delay(220);
  lastTransport = 'local-mirror';
  const current = readLocalBlogs();
  const next = current.filter((b) => b.id !== id);
  writeLocalBlogs(next);
  return id;
}

export async function resetSeedBlogs() {
  shouldThrowSimulated();
  const initial = dbSeed.blogs || [];
  writeLocalBlogs(initial);
  return initial;
}
