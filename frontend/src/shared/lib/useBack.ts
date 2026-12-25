import { useNavigate } from 'react-router';

export function useBack(fallbackTo: string) {
  const navigate = useNavigate();
  return () =>
    window.history.state?.idx > 0
      ? navigate(-1)
      : navigate(fallbackTo, { replace: true });
}
