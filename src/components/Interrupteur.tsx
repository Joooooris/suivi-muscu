// Interrupteur marche / arrêt (pour les réglages).

interface Props {
  libelle: string;
  detail?: string;
  valeur: boolean;
  onChange: (valeur: boolean) => void;
}

export default function Interrupteur({ libelle, detail, valeur, onChange }: Props) {
  return (
    <label className="interrupteur">
      <span>
        <span className="ligne-titre">{libelle}</span>
        {detail && <span className="ligne-detail">{detail}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={valeur}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  );
}
