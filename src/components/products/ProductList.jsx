// ProductList.jsx
// Responsive grid of ProductCard with loading + empty states.
import ProductCard from './ProductCard'
import Spinner from '../common/Spinner'

export default function ProductList({ products, loading, emptyMessage = 'No products found' }) {
  if (loading) {
    return <Spinner label="Loading products..." />
  }

  if (!products.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-16 text-center text-gray-500">
        <span className="text-4xl">🔍</span>
        <p className="text-sm font-medium">{emptyMessage}</p>
        <p className="text-xs text-gray-400">Try adjusting your search or filter.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
