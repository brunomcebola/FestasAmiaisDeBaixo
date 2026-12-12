// The exported 404 page redirects unknown paths home without JavaScript.
export default function NotFound() {
  return <meta httpEquiv="refresh" content="0; url=/" />;
}
