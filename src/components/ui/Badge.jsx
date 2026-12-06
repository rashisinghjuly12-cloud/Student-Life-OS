const variants = {
  default:  'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300',
  primary:  'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400',
  success:  'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  warning:  'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
  danger:   'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
  info:     'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400',
}

export default function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${variants[variant]} ${className}`}>
      {children}
    </span>
  )
}
