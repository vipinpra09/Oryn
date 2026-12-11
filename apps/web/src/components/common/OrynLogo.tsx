interface OrynLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  light?: boolean;
}

export function OrynLogo({
  size = 'md',
  showWordmark = true,
  light = false,
}: OrynLogoProps) {
  const dim = size === 'sm' ? 28 : size === 'lg' ? 40 : 32;
  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="9" fill="#142C52" />
        <path
          d="M9 25L16 18L21 21L27 11"
          stroke="#3B82F6"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M23 11H27V15"
          stroke="#3B82F6"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9" cy="25" r="2.6" fill="#F8FAFC" />
        <circle cx="16" cy="18" r="2.6" fill="#F8FAFC" />
        <circle
          cx="21"
          cy="21"
          r="2.6"
          fill="#3B82F6"
          stroke="#F8FAFC"
          strokeWidth="1.2"
        />
        <circle
          cx="27"
          cy="11"
          r="2.6"
          fill="#16A34A"
          stroke="#F8FAFC"
          strokeWidth="1.2"
        />
      </svg>
      {showWordmark && (
        <span
          className={`font-bold tracking-tight ${textSize} ${
            light ? 'text-white' : 'text-oryn-navy'
          }`}
        >
          ORYN
        </span>
      )}
    </span>
  );
}
