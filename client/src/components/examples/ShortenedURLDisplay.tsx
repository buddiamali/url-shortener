import ShortenedURLDisplay from '../ShortenedURLDisplay';

export default function ShortenedURLDisplayExample() {
  return (
    <ShortenedURLDisplay 
      shortUrl="https://short.link/abc123"
      originalUrl="https://www.example.com/very/long/url/path/with/many/segments/and/parameters?query=value&another=param"
    />
  );
}
