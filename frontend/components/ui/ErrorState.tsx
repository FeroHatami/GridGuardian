export function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-red/30 bg-red/10 p-4 text-sm text-red">
      {message}
    </div>
  );
}

