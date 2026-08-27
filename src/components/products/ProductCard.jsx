// ProductCard.jsx
// Card showing images[0], title, price and category.name with a hover state.
export default function ProductCard({ product }) {
  const image = product.images?.[0] || 'https://placehold.co/600x400'
  const categoryName = product.category?.name || 'Uncategorized'

  return (
    <article className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="aspect-square w-full overflow-hidden bg-gray-100">
        <img
          src={image}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.src = 'https://placehold.co/600x400'
          }}
        />
      </div>
      <div className="space-y-1 p-4">
        <span className="inline-block rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-600">
          {categoryName}
        </span>
        <h3 className="line-clamp-2 text-sm font-semibold text-gray-900">{product.title}</h3>
        <p className="text-base font-bold text-brand-600">
          {new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
          }).format(product.price)}
        </p>
      </div>
    </article>
  )
}
