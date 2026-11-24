type Props = { productId: string; productName: string }

/** Ilustrações locais temporárias; troca por <img src={imageUrl}> quando houver fotos reais. */
export function ProductArtwork({ productId, productName }: Props) {
  const common = { role: 'img' as const, 'aria-label': `Ilustração de ${productName}`, viewBox: '0 0 240 240', className: 'product-artwork' }
  if (productId === 'camiseta-caaso') {
    return <svg {...common}><ellipse cx="122" cy="215" rx="70" ry="10" fill="#000" opacity=".08"/><path d="m71 53 31-13h36l31 13 38 39-32 32-18-18v100H83V106l-18 18-32-32Z" fill="#242424" stroke="#111" strokeWidth="4" strokeLinejoin="round"/><path d="M103 40q3 23 17 23t17-23" fill="#111"/><path d="m69 54-23 39 23 20M171 54l23 39-23 20" fill="none" stroke="#454545" strokeWidth="3"/><text x="120" y="124" textAnchor="middle" fontSize="12" fill="#F5C518" fontWeight="700">ATLÉTICA</text><text x="120" y="148" textAnchor="middle" fontSize="28" fill="#F5C518" fontWeight="900">CAASO</text></svg>
  }
  if (productId === 'moletom-caaso') {
    return <svg {...common}><ellipse cx="120" cy="218" rx="77" ry="10" fill="#000" opacity=".08"/><path d="M86 55Q85 25 120 25t34 30l23 9 42 61-32 24-24-29v91H77v-91l-24 29-32-24 42-61Z" fill="#222" stroke="#111" strokeWidth="4" strokeLinejoin="round"/><path d="M87 55q33 37 66 0M120 79v61M88 155h64l-7 23H95Z" fill="none" stroke="#474747" strokeWidth="3"/><text x="120" y="124" textAnchor="middle" fontSize="12" fill="#F5C518" fontWeight="700">ATLÉTICA</text><text x="120" y="146" textAnchor="middle" fontSize="25" fill="#F5C518" fontWeight="900">CAASO</text></svg>
  }
  if (productId === 'bone-caaso') {
    return <svg {...common}><ellipse cx="121" cy="214" rx="88" ry="11" fill="#000" opacity=".08"/><path d="M57 145Q54 68 116 64q68-5 75 79l-16 35H69Z" fill="#202020" stroke="#111" strokeWidth="4"/><path d="M64 169q70-23 146 8-17 31-92 31-51 0-88-14Z" fill="#151515"/><path d="M118 67v90" stroke="#363636" strokeWidth="3"/><text x="123" y="129" textAnchor="middle" fontSize="26" fill="#F5C518" fontWeight="900">CAASO</text></svg>
  }
  if (productId === 'caneca-caaso') {
    return <svg {...common}><ellipse cx="118" cy="214" rx="69" ry="10" fill="#000" opacity=".08"/><path d="M58 79h117v100q0 22-22 22H80q-22 0-22-22Z" fill="#222" stroke="#111" strokeWidth="4"/><path d="M176 90h14q35 0 32 35-3 30-46 29" fill="none" stroke="#222" strokeWidth="15"/><path d="M176 90h14q35 0 32 35-3 30-46 29" fill="none" stroke="#666" strokeWidth="4"/><ellipse cx="116" cy="79" rx="58" ry="8" fill="#414141"/><text x="117" y="137" textAnchor="middle" fontSize="13" fill="#F5C518" fontWeight="700">ATLÉTICA</text><text x="117" y="162" textAnchor="middle" fontSize="27" fill="#F5C518" fontWeight="900">CAASO</text></svg>
  }
  return <svg {...common}><ellipse cx="120" cy="217" rx="75" ry="10" fill="#000" opacity=".08"/><path d="M57 82h126l-9 123H66Z" fill="#242424" stroke="#111" strokeWidth="4"/><path d="M91 93V63q0-30 29-30t29 30v30" fill="none" stroke="#202020" strokeWidth="13"/><path d="M91 93V63q0-30 29-30t29 30v30" fill="none" stroke="#777" strokeWidth="3"/><text x="120" y="142" textAnchor="middle" fontSize="15" fill="#F5C518" fontWeight="700">ATLÉTICA</text><text x="120" y="171" textAnchor="middle" fontSize="33" fill="#F5C518" fontWeight="900">CAASO</text></svg>
}
