
import { useState } from "react";

export function useFirebaseData<T>(key: string, defaultValue: T) {
  const [data, setData] = useState<T>(defaultValue);
  const [loading, setLoading] = useState(false);

  const updateData = async (newData: T) => {
    setData(newData);
    // في المستقبل، يمكن إضافة منطق حفظ البيانات في Firebase هنا
    return Promise.resolve();
  };

  return {
    data,
    loading,
    updateData
  };
}
