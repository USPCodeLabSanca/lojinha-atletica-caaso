import type { ProductArtworkView } from '../types/store'

type Props = {
  productId: string
  productName: string
  view?: ProductArtworkView
  className?: string
}

/** Ilustrações locais temporárias; troca por <img src={imageUrl}> quando houver fotos reais. */
export function ProductArtwork({
  productId,
  productName,
  view = 'front',
  className = 'product-artwork',
}: Props) {
  const viewBox = view === 'detail' ? '45 55 150 135' : '0 0 240 240'
  const viewSuffix =
    view === 'detail' ? ' (detalhe)' : view === 'back' ? ' (costas)' : ''
  const common = {
    role: 'img' as const,
    'aria-label': `Ilustração de ${productName}${viewSuffix}`,
    viewBox,
    className,
  }

  if (productId === 'camiseta-caaso') {
    return (
      <svg {...common}>
        <ellipse cx="122" cy="215" rx="70" ry="10" fill="#000" opacity=".08" />
        <path
          d="m71 53 31-13h36l31 13 38 39-32 32-18-18v100H83V106l-18 18-32-32Z"
          fill="#242424"
          stroke="#111"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {view === 'back' ? (
          <>
            <path d="M103 40q17 8 34 0" fill="#181818" />
            <text x="120" y="108" textAnchor="middle" fontSize="11" fill="#F5C518" fontWeight="700" letterSpacing="2">
              EST. 1953
            </text>
            <text x="120" y="138" textAnchor="middle" fontSize="24" fill="#F5C518" fontWeight="900">
              CAASO
            </text>
            <text x="120" y="156" textAnchor="middle" fontSize="9" fill="#FFF3C4" fontWeight="700" letterSpacing="1.6">
              SÃO CARLOS • USP
            </text>
          </>
        ) : (
          <>
            <path d="M103 40q3 23 17 23t17-23" fill="#111" />
            <path d="m69 54-23 39 23 20M171 54l23 39-23 20" fill="none" stroke="#454545" strokeWidth="3" />
            <text x="120" y="124" textAnchor="middle" fontSize="12" fill="#F5C518" fontWeight="700">
              ATLÉTICA
            </text>
            <text x="120" y="148" textAnchor="middle" fontSize="28" fill="#F5C518" fontWeight="900">
              CAASO
            </text>
          </>
        )}
      </svg>
    )
  }

  if (productId === 'moletom-caaso') {
    return (
      <svg {...common}>
        <ellipse cx="120" cy="218" rx="77" ry="10" fill="#000" opacity=".08" />
        <path
          d="M86 55Q85 25 120 25t34 30l23 9 42 61-32 24-24-29v91H77v-91l-24 29-32-24 42-61Z"
          fill="#222"
          stroke="#111"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {view === 'back' ? (
          <>
            <path d="M87 55q33 20 66 0" fill="#181818" stroke="#3c3c3c" strokeWidth="3" />
            <text x="120" y="114" textAnchor="middle" fontSize="10" fill="#FFF3C4" fontWeight="700" letterSpacing="2">
              ATLÉTICA
            </text>
            <text x="120" y="140" textAnchor="middle" fontSize="25" fill="#F5C518" fontWeight="900">
              CAASO
            </text>
            <line x1="94" y1="152" x2="146" y2="152" stroke="#F5C518" strokeWidth="2.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M87 55q33 37 66 0M120 79v61M88 155h64l-7 23H95Z" fill="none" stroke="#474747" strokeWidth="3" />
            <text x="120" y="124" textAnchor="middle" fontSize="12" fill="#F5C518" fontWeight="700">
              ATLÉTICA
            </text>
            <text x="120" y="146" textAnchor="middle" fontSize="25" fill="#F5C518" fontWeight="900">
              CAASO
            </text>
          </>
        )}
      </svg>
    )
  }

  if (productId === 'bone-caaso') {
    return (
      <svg {...common}>
        <ellipse cx="121" cy="214" rx="88" ry="11" fill="#000" opacity=".08" />
        <path
          d="M57 145Q54 68 116 64q68-5 75 79l-16 35H69Z"
          fill="#202020"
          stroke="#111"
          strokeWidth="4"
        />
        {view === 'back' ? (
          <>
            <path d="M84 166q36-16 72 0" fill="none" stroke="#F5C518" strokeWidth="5" strokeLinecap="round" />
            <circle cx="120" cy="161" r="6" fill="#151515" stroke="#F5C518" strokeWidth="3" />
            <text x="120" y="122" textAnchor="middle" fontSize="13" fill="#F5C518" fontWeight="800" letterSpacing="2">
              ATLÉTICA CAASO
            </text>
          </>
        ) : (
          <>
            <path d="M64 169q70-23 146 8-17 31-92 31-51 0-88-14Z" fill="#151515" />
            <path d="M118 67v90" stroke="#363636" strokeWidth="3" />
            <text x="123" y="129" textAnchor="middle" fontSize="26" fill="#F5C518" fontWeight="900">
              CAASO
            </text>
          </>
        )}
      </svg>
    )
  }

  if (productId === 'caneca-caaso') {
    return (
      <svg {...common}>
        <ellipse cx="118" cy="214" rx="69" ry="10" fill="#000" opacity=".08" />
        <path
          d="M58 79h117v100q0 22-22 22H80q-22 0-22-22Z"
          fill="#222"
          stroke="#111"
          strokeWidth="4"
        />
        <path
          d={view === 'back' ? 'M58 90H44q-35 0-32 35 3 30 46 29' : 'M176 90h14q35 0 32 35-3 30-46 29'}
          fill="none"
          stroke="#222"
          strokeWidth="15"
        />
        <path
          d={view === 'back' ? 'M58 90H44q-35 0-32 35 3 30 46 29' : 'M176 90h14q35 0 32 35-3 30-46 29'}
          fill="none"
          stroke="#666"
          strokeWidth="4"
        />
        <ellipse cx="116" cy="79" rx="58" ry="8" fill="#414141" />
        {view === 'back' ? (
          <>
            <text x="117" y="138" textAnchor="middle" fontSize="12" fill="#FFF3C4" fontWeight="700" letterSpacing="1.8">
              ORGULHO DE SER
            </text>
            <text x="117" y="162" textAnchor="middle" fontSize="25" fill="#F5C518" fontWeight="900">
              CAASO
            </text>
          </>
        ) : (
          <>
            <text x="117" y="137" textAnchor="middle" fontSize="13" fill="#F5C518" fontWeight="700">
              ATLÉTICA
            </text>
            <text x="117" y="162" textAnchor="middle" fontSize="27" fill="#F5C518" fontWeight="900">
              CAASO
            </text>
          </>
        )}
      </svg>
    )
  }

  return (
    <svg {...common}>
      <ellipse cx="120" cy="217" rx="75" ry="10" fill="#000" opacity=".08" />
      <path d="M57 82h126l-9 123H66Z" fill="#242424" stroke="#111" strokeWidth="4" />
      <path d="M91 93V63q0-30 29-30t29 30v30" fill="none" stroke="#202020" strokeWidth="13" />
      <path d="M91 93V63q0-30 29-30t29 30v30" fill="none" stroke="#777" strokeWidth="3" />
      {view === 'back' ? (
        <>
          <rect x="86" y="114" width="68" height="44" rx="8" fill="#1c1c1c" stroke="#3d3d3d" strokeWidth="3" />
          <text x="120" y="142" textAnchor="middle" fontSize="14" fill="#F5C518" fontWeight="800">
            CAASO
          </text>
        </>
      ) : (
        <>
          <text x="120" y="142" textAnchor="middle" fontSize="15" fill="#F5C518" fontWeight="700">
            ATLÉTICA
          </text>
          <text x="120" y="171" textAnchor="middle" fontSize="33" fill="#F5C518" fontWeight="900">
            CAASO
          </text>
        </>
      )}
    </svg>
  )
}
