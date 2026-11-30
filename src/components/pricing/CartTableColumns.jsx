export default function CartTableColumns({ showImageColumn = false, showAction = true }) {
  const weights = [6, ...(showImageColumn ? [7] : []), showImageColumn ? 21 : 28, 13, 12, 14, 19, ...(showAction ? [8] : [])];
  const total = weights.reduce((sum, width) => sum + width, 0);
  return <colgroup>{weights.map((width, index) => <col key={index} style={{ width: `${width / total * 100}%` }} />)}</colgroup>;
}
