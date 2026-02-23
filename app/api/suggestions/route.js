import { NextResponse } from 'next/server';

const mockSuggestions = [
  'React Query tutorial',
  'React hooks guide',
  'JavaScript best practices',
  'TypeScript fundamentals',
  'Node.js development',
  'Web development tips',
  'CSS Grid layout',
  'Vue.js vs React',
  'Python programming',
  'Machine learning basics',
  'Data structures and algorithms',
  'System design patterns',
  'Database optimization',
  'API design principles',
  'Microservices architecture',
  'Frontend performance optimization',
  'Backend API design',
  'Database indexing strategies',
  'Cloud computing basics',
  'DevOps best practices',
  'Security best practices',
  'Code review guidelines',
  'Testing strategies',
  'Deployment automation',
  'Monitoring and logging',
  'Error handling patterns',
  'State management solutions',
  'Component architecture',
  'Performance monitoring',
  'User experience design',
];

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') ?? '';
  const cursorRaw = searchParams.get('cursor') ?? '0';
  const cursor = Number.isFinite(Number(cursorRaw)) ? Number(cursorRaw) : 0;

  await sleep(500 + Math.random() * 1000);

  if (q.toLowerCase() === 'error') {
    return NextResponse.json(
      { message: 'Network error: Unable to fetch suggestions' },
      { status: 500 }
    );
  }

  if (q.toLowerCase() === 'empty') {
    return NextResponse.json({
      suggestions: [],
      nextCursor: null,
      hasNextPage: false,
    });
  }

  const query = q.trim();
  if (!query) {
    return NextResponse.json({
      suggestions: [],
      nextCursor: null,
      hasNextPage: false,
    });
  }

  const filteredSuggestions = mockSuggestions.filter(suggestion =>
    suggestion.toLowerCase().includes(query.toLowerCase())
  );

  const pageSize = 5;
  const startIndex = cursor * pageSize;
  const endIndex = startIndex + pageSize;
  const pageSuggestions = filteredSuggestions.slice(startIndex, endIndex);

  return NextResponse.json({
    suggestions: pageSuggestions,
    nextCursor: endIndex < filteredSuggestions.length ? cursor + 1 : null,
    hasNextPage: endIndex < filteredSuggestions.length,
  });
}

