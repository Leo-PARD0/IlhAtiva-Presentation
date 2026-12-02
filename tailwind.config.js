import animate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: ["class"],
    content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
  	extend: {
  		opacity: Object.fromEntries(Array.from({ length: 101 }, (_, i) => [i, `${i / 100}`])),
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
			sm: 'calc(var(--radius) - 4px)',
			card: 'var(--radius-card)',
			control: 'var(--radius-control)',
			full: 'var(--radius-full)'
  		},
  		colors: {
			"surface-light": "rgb(var(--surface-light-rgb) / <alpha-value>)",
			"surface-base": "rgb(var(--surface-base-rgb) / <alpha-value>)",
			"surface-menu": "rgb(var(--surface-menu-rgb) / <alpha-value>)",
			"container-primary": "rgb(var(--container-primary-rgb) / <alpha-value>)",
			"container-secondary": "rgb(var(--container-secondary-rgb) / <alpha-value>)",
			"container-accent": "rgb(var(--container-accent-rgb) / <alpha-value>)",
			"petrol": "rgb(var(--petrol-rgb) / <alpha-value>)",
			"petrol-deep": "rgb(var(--petrol-deep-rgb) / <alpha-value>)",
			"victoria": "rgb(var(--victoria-rgb) / <alpha-value>)",
			"leo": "rgb(var(--leo-rgb) / <alpha-value>)",
			"territory": "rgb(var(--territory-rgb) / <alpha-value>)",
			"sun": "rgb(var(--sun-rgb) / <alpha-value>)",
			"text-primary": "rgb(var(--text-primary-rgb) / <alpha-value>)",
			"text-secondary": "rgb(var(--text-secondary-rgb) / <alpha-value>)",
			"text-tertiary": "rgb(var(--text-tertiary-rgb) / <alpha-value>)",
			"text-inverse": "rgb(var(--text-inverse-rgb) / <alpha-value>)",
			"border-subtle": "rgb(var(--border-subtle-rgb) / <alpha-value>)",
			"border-default": "rgb(var(--border-default-rgb) / <alpha-value>)",
			"border-strong": "rgb(var(--border-strong-rgb) / <alpha-value>)",
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		fontFamily: {
  			heading: ['var(--font-heading)'],
  			body: ['var(--font-body)'],
  			display: ['var(--font-display)'],
  			mono: ['var(--font-mono)']
  		},
		boxShadow: {
			xs: '0 1px 2px 0 rgb(15 23 42 / 0.05)',
			card: 'var(--shadow-card)',
			button: 'var(--shadow-button)',
			menu: 'var(--shadow-menu)'
		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out'
  		}
  	}
  },
  plugins: [animate],
}
