interface TotalsCardsProps {
  items: { label: string; value: string | number }[];
}

export default function TotalsCards({ items }: TotalsCardsProps) {
  return (
    <div className="cards">
      {items.map((item) => (
        <div className="card" key={item.label}>
          <div className="label">{item.label}</div>
          <div className="value">{item.value}</div>
        </div>
      ))}
    </div>
  );
}
