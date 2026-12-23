import { useCallback, useEffect, useRef, useState } from "react";

type ObjectUrlState = {
  key: string;
  url: string;
  type: string;
  error: boolean;
};

export function useObjectUrl(
  fetchFile: () => Promise<Blob>,
  key: string,
  enabled = true,
) {
  const fetchFileRef = useRef(fetchFile);
  const [state, setState] = useState<ObjectUrlState>({
    key: "",
    url: "",
    type: "",
    error: false,
  });

  useEffect(() => {
    fetchFileRef.current = fetchFile;
  }, [fetchFile]);

  useEffect(() => {
    if (!enabled || !key) return;

    let active = true;
    let objectUrl = "";

    void fetchFileRef
      .current()
      .then((blob) => {
        if (!active) return;

        objectUrl = URL.createObjectURL(blob);
        setState({
          key,
          url: objectUrl,
          type: blob.type,
          error: false,
        });
      })
      .catch(() => {
        if (active) {
          setState({ key, url: "", type: "", error: true });
        }
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [enabled, key]);

  const isCurrent = state.key === key;
  const url = isCurrent ? state.url : "";
  const type = isCurrent ? state.type : "";
  const error = isCurrent ? state.error : false;
  const isLoading = enabled && !!key && (!isCurrent || (!url && !error));

  const markError = useCallback(() => {
    setState({ key, url: "", type: "", error: true });
  }, [key]);

  return { url, type, error, isLoading, markError };
}
