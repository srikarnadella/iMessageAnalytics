import type { ReactNode } from "react";
import { LoadingState } from "./LoadingState";
import { ErrorState, EmptyState } from "./ErrorState";

interface QueryState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function Async<T>({
  state,
  loadingLabel,
  isEmpty,
  emptyMessage,
  children,
}: {
  state: QueryState<T>;
  loadingLabel?: string;
  isEmpty?: (data: T) => boolean;
  emptyMessage?: string;
  children: (data: T) => ReactNode;
}) {
  if (state.loading && !state.data) return <LoadingState label={loadingLabel} />;
  if (state.error) return <ErrorState message={state.error} />;
  if (!state.data) return <LoadingState label={loadingLabel} />;
  if (isEmpty?.(state.data)) return <EmptyState message={emptyMessage} />;
  return <>{children(state.data)}</>;
}
