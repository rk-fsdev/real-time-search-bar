# Search Suggestions Demo

A simple search app that shows suggestions as you type. Built with React and React Query.

## Requirements

- Node: v20.16.0

## What it does

- Shows search suggestions with a 300ms delay (so it doesn't spam the server)
- Has a "Load More" button to get more results
- Handles errors gracefully
- Cancels old requests when you type something new

## Getting started

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`

## Try it out

- Just start typing to see suggestions
- Type "empty" to see what happens with no results
- Type "error" to see error handling
- Use the "Load More" button to get more results

## Built with

- React 18
- React Query
- Vite
