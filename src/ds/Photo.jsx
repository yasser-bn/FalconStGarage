/** A responsive photograph. Its enclosing scene or collection reserves the space. */
export default function Photo({ src, srcSet, sizes, sources = [], alt = "", eager = false, className = "", style, children }) {
  return (
    <picture className={`photo ${className}`.trim()} style={style}>
      {sources.map((source) => <source key={source.media} sizes={sizes} {...source} />)}
      <img src={src} srcSet={srcSet} sizes={sizes} alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} />
      {children}
    </picture>
  );
}
