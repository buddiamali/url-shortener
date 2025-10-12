import RecentURLsList from '../RecentURLsList';

export default function RecentURLsListExample() {
  const mockUrls = [
    {
      id: '1',
      shortUrl: 'https://short.link/abc123',
      originalUrl: 'https://www.example.com/very/long/url/path',
      createdAt: new Date(),
    },
    {
      id: '2',
      shortUrl: 'https://short.link/xyz789',
      originalUrl: 'https://www.another-example.com/page',
      createdAt: new Date(),
    },
  ];

  return <RecentURLsList urls={mockUrls} />;
}
