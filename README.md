# InkPulse — React Blog CRUD Application (Assignment 9)

A full CRUD Blog Application built with React, Axios, and JSON Server (`db.json`), supporting text, image, and embedded video content with an enforced 1,000-word article limit.

## Features
- Create, Read, Update, and Delete (CRUD) blog posts via Axios
- `db.json` mock REST API collection (`blogs`) powered by `json-server`
- Rich media support (cover images + YouTube, Vimeo, or MP4 video embeds)
- Live word counter with strict 1,000-word maximum content enforcement
- Keyword search, category filter, loading spinner, empty state, and API failure recovery
- Automatic static fallback mirror when deployed to GitHub Pages without a running local backend

## Run Locally with JSON Server
```bash
npm install
npm run server   # Starts JSON Server at http://localhost:3001
npm run dev      # Starts Vite dev server
```

## Live Deployment
Once deployed, the live site can be viewed at: [https://soumyadeep231001102218.github.io/assignment-9-blog-crud/](https://soumyadeep231001102218.github.io/assignment-9-blog-crud/)
