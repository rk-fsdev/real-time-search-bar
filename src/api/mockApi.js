// Mock API function to simulate search suggestions with pagination
export const fetchSuggestions = async ({ query, pageParam = 0 }) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));

  // Mock data - in a real app, this would be an actual API call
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

  // Filter suggestions based on query
  const filteredSuggestions = mockSuggestions.filter(suggestion =>
    suggestion.toLowerCase().includes(query.toLowerCase())
  );

  // Simulate empty results for certain queries
  if (query.toLowerCase() === 'empty') {
    return {
      suggestions: [],
      nextCursor: null,
      hasNextPage: false,
    };
  }

  // Simulate error for certain queries
  if (query.toLowerCase() === 'error') {
    throw new Error('Network error: Unable to fetch suggestions');
  }

  const pageSize = 5;
  const startIndex = pageParam * pageSize;
  const endIndex = startIndex + pageSize;
  const pageSuggestions = filteredSuggestions.slice(startIndex, endIndex);

  return {
    suggestions: pageSuggestions,
    nextCursor: endIndex < filteredSuggestions.length ? pageParam + 1 : null,
    hasNextPage: endIndex < filteredSuggestions.length,
  };
};
