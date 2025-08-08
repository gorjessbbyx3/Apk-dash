import { QueryClient } from "@tanstack/react-query";

// Create a custom fetch function that includes session headers
const customFetch = async (url: string, options: RequestInit = {}) => {
  const sessionId = localStorage.getItem('sessionId');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (sessionId) {
    headers['X-Session-Id'] = sessionId;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // Handle session expiry
  if (response.status === 401) {
    localStorage.removeItem('sessionId');
    localStorage.removeItem('user');
    window.location.reload();
  }

  return response;
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
      queryFn: async ({ queryKey }) => {
        const url = queryKey[0] as string;
        const params = queryKey[1] as Record<string, any> | undefined;

        let finalUrl = url;
        if (params) {
          const searchParams = new URLSearchParams();
          Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined) {
              searchParams.append(key, value.toString());
            }
          });
          finalUrl += `?${searchParams.toString()}`;
        }

        const response = await customFetch(finalUrl);
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json();
      },
    },
  },
});