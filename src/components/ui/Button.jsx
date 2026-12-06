export default function Button({ children, variant = 'primary', size = 'md', className = '', ...props }) {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors',
    danger: 'bg-red-500 hover:bg-red-600 text-white font-medium rounded-xl transition-all duration-200 active:scale-95',
  }
  const sizes = {
    sm: 'text-xs py-1.5 px-3',
    md: 'text-sm py-2 px-4',
    lg: 'text-base py-2.5 px-6',
    icon: 'p-2',
  }
  return (
    <button
      className={`${variants[variant]} ${size !== 'icon' && size !== 'sm' ? '' : sizes[size]} ${className} inline-flex items-center gap-2`}
      {...props}
    >
      {children}
    </button>
  )
}
