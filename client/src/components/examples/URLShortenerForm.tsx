import URLShortenerForm from '../URLShortenerForm';

export default function URLShortenerFormExample() {
  return (
    <URLShortenerForm 
      onShorten={(url) => console.log('Shorten URL:', url)}
      isLoading={false}
    />
  );
}
