import CrearSalaForm from './CrearSalaForm';

type Props = {
  isAdmin: boolean;
};

export default function SalasAdminSection({ isAdmin }: Props) {
  if (!isAdmin) {
    return null;
  }

  return <CrearSalaForm isAdmin={isAdmin} />;
}
