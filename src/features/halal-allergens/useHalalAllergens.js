
import { useEffect, useState } from "react";

export function useHalalAllergens() {
  const [data, setData] = useState({
    halalStatuses: [],
    allergens: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("/data/halal-allergens.json")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load Halal and allergen data");
        }

        return response.json();
      })
      .then((result) => {
        if (active) {
          setData(result);
          setError(false);
        }
      })
      .catch(() => {
        if (active) {
          setError(true);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return {
    data,
    loading,
    error,
  };
}
